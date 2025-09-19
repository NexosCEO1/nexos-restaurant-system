// Dine Brands Local File Data Processor
// Processes sales, inventory, and labor data from local POS export files

import * as fs from 'fs/promises';
import * as path from 'path';
import * as Papa from 'papaparse';
import * as fg from 'fast-glob';

export interface DineBrandsFileConfig {
  dataDirectory: string; // Path to local data directory
  salesFilePattern: string; // e.g., "*sales*.csv" or "daily_sales*.json"
  inventoryFilePattern: string; 
  laborFilePattern: string;
  fileFormat: 'csv' | 'json' | 'excel' | 'xml';
  delimiter?: string; // For CSV files
  encoding?: string; // File encoding, default 'utf8'
}

export interface ParsedFileData {
  fileName: string;
  lastModified: Date;
  recordCount: number;
  data: any[];
  parseErrors: string[];
}

export class DineBrandsFileProcessor {
  private config: DineBrandsFileConfig;

  constructor(config: DineBrandsFileConfig) {
    this.config = {
      delimiter: ',',
      encoding: 'utf8',
      ...config
    };
  }

  async getSalesFiles(date?: Date): Promise<ParsedFileData[]> {
    console.log('📁 Scanning for Dine Brands sales files...');
    return this.findAndParseFiles(this.config.salesFilePattern, date);
  }

  async getInventoryFiles(): Promise<ParsedFileData[]> {
    console.log('📦 Scanning for Dine Brands inventory files...');
    return this.findAndParseFiles(this.config.inventoryFilePattern);
  }

  async getLaborFiles(date?: Date): Promise<ParsedFileData[]> {
    console.log('👥 Scanning for Dine Brands labor files...');
    return this.findAndParseFiles(this.config.laborFilePattern, date);
  }

  private async findAndParseFiles(pattern: string, date?: Date): Promise<ParsedFileData[]> {
    try {
      // Check if data directory exists
      const dirExists = await this.directoryExists(this.config.dataDirectory);
      if (!dirExists) {
        console.warn(`⚠️ Data directory not found: ${this.config.dataDirectory}`);
        console.log('📝 To use local file integration:');
        console.log(`   1. Create directory: ${this.config.dataDirectory}`);
        console.log(`   2. Copy your POS export files to that directory`);
        console.log(`   3. NEXOS will automatically detect and process them`);
        return [];
      }

      // Use fast-glob to find matching files with proper glob patterns
      const globPattern = path.join(this.config.dataDirectory, pattern);
      const matchingFiles = await fg(globPattern, {
        onlyFiles: true,
        caseSensitiveMatch: false
      });
      
      // Filter by date if provided
      let filteredFiles = matchingFiles;
      if (date) {
        const dateStr = date.toISOString().split('T')[0]; // YYYY-MM-DD
        const dateStrCompact = dateStr.replace(/-/g, ''); // YYYYMMDD
        const dateStrUS = date.toLocaleDateString('en-US').replace(/\//g, ''); // MMDDYYYY
        
        filteredFiles = matchingFiles.filter(filePath => {
          const fileName = path.basename(filePath);
          return fileName.includes(dateStr) || 
                 fileName.includes(dateStrCompact) || 
                 fileName.includes(dateStrUS);
        });
      }
      
      if (filteredFiles.length === 0) {
        console.log(`📄 No matching files found for pattern: ${pattern}`);
        console.log(`   Searched in: ${this.config.dataDirectory}`);
        console.log(`   Available files: ${(await fs.readdir(this.config.dataDirectory)).join(', ')}`);
        return [];
      }

      // Parse each matching file
      const parsedFiles: ParsedFileData[] = [];
      
      for (const filePath of filteredFiles) {
        try {
          const fileName = path.basename(filePath);
          const fileStats = await fs.stat(filePath);
          const parsedData = await this.parseFile(filePath);
          
          parsedFiles.push({
            fileName,
            lastModified: fileStats.mtime,
            recordCount: parsedData.length,
            data: parsedData,
            parseErrors: []
          });
          
          console.log(`✅ Processed ${fileName}: ${parsedData.length} records`);
        } catch (error) {
          const fileName = path.basename(filePath);
          console.error(`❌ Error processing file ${fileName}:`, error);
          parsedFiles.push({
            fileName,
            lastModified: new Date(),
            recordCount: 0,
            data: [],
            parseErrors: [String(error)]
          });
        }
      }

      return parsedFiles;
    } catch (error) {
      console.error('❌ Error scanning for files:', error);
      return [];
    }
  }

  private async directoryExists(dirPath: string): Promise<boolean> {
    try {
      const stats = await fs.stat(dirPath);
      return stats.isDirectory();
    } catch {
      return false;
    }
  }

  private filterFilesByPattern(files: string[], pattern: string, date?: Date): string[] {
    // Convert glob pattern to regex
    const regexPattern = pattern
      .replace(/\*/g, '.*')
      .replace(/\?/g, '.');
    
    const regex = new RegExp(regexPattern, 'i');
    
    let matchingFiles = files.filter(file => regex.test(file));
    
    // Filter by date if provided
    if (date) {
      const dateStr = date.toISOString().split('T')[0]; // YYYY-MM-DD
      const dateStrCompact = dateStr.replace(/-/g, ''); // YYYYMMDD
      const dateStrUS = date.toLocaleDateString('en-US').replace(/\//g, ''); // MMDDYYYY
      
      matchingFiles = matchingFiles.filter(file => 
        file.includes(dateStr) || 
        file.includes(dateStrCompact) || 
        file.includes(dateStrUS)
      );
    }
    
    // Sort by filename (most recent first)
    return matchingFiles.sort().reverse();
  }

  private async parseFile(filePath: string): Promise<any[]> {
    const fileContent = await fs.readFile(filePath, { encoding: this.config.encoding as BufferEncoding });
    
    switch (this.config.fileFormat) {
      case 'csv':
        return this.parseCSV(fileContent);
      case 'json':
        return this.parseJSON(fileContent);
      case 'xml':
        return this.parseXML(fileContent);
      default:
        throw new Error(`Unsupported file format: ${this.config.fileFormat}`);
    }
  }

  private parseCSV(content: string): any[] {
    try {
      const result = Papa.parse(content, {
        header: true,
        skipEmptyLines: true,
        transformHeader: (header: string) => header.trim(),
        transform: (value: string) => this.parseValue(value),
        error: (error: any) => {
          console.error('CSV parse error:', error);
        }
      });
      
      if (result.errors.length > 0) {
        console.warn('CSV parsing warnings:', result.errors);
      }
      
      return result.data as any[];
    } catch (error) {
      console.error('Failed to parse CSV with PapaParse:', error);
      return [];
    }
  }

  private parseJSON(content: string): any[] {
    try {
      const parsed = JSON.parse(content);
      // Handle different JSON structures
      if (Array.isArray(parsed)) {
        return parsed;
      } else if (parsed.data && Array.isArray(parsed.data)) {
        return parsed.data;
      } else if (parsed.records && Array.isArray(parsed.records)) {
        return parsed.records;
      } else {
        return [parsed]; // Single record
      }
    } catch (error) {
      throw new Error(`Invalid JSON format: ${error}`);
    }
  }

  private parseXML(content: string): any[] {
    // Simple XML parsing - in production, you'd use a proper XML parser
    console.warn('⚠️ XML parsing is basic - for production use a proper XML parser');
    
    // Extract records between tags (simplified approach)
    const recordMatches = content.match(/<record[^>]*>.*?<\/record>/gi);
    if (!recordMatches) return [];
    
    return recordMatches.map((recordXml, index) => {
      // Extract field values (simplified)
      const fields: any = { id: index + 1 };
      const fieldMatches = recordXml.match(/<(\w+)>([^<]*)<\/\1>/gi);
      
      if (fieldMatches) {
        fieldMatches.forEach(fieldMatch => {
          const tagMatch = fieldMatch.match(/<(\w+)>([^<]*)<\/\1>/);
          if (tagMatch) {
            fields[tagMatch[1]] = this.parseValue(tagMatch[2]);
          }
        });
      }
      
      return fields;
    });
  }

  private parseValue(value: string): any {
    if (!value || value.trim() === '') return null;
    
    // Try to parse as number
    if (/^\d+\.?\d*$/.test(value)) {
      return parseFloat(value);
    }
    
    // Try to parse as date
    if (value.match(/^\d{4}-\d{2}-\d{2}/) || value.match(/^\d{1,2}\/\d{1,2}\/\d{4}/)) {
      const date = new Date(value);
      if (!isNaN(date.getTime())) {
        return date;
      }
    }
    
    // Try to parse as boolean
    if (value.toLowerCase() === 'true' || value.toLowerCase() === 'false') {
      return value.toLowerCase() === 'true';
    }
    
    return value;
  }

  // Transform raw file data to NEXOS universal format
  transformSalesData(rawData: any[], storeId: string, brandName: string = 'IHOP'): any[] {
    console.log(`🔄 Transforming ${rawData.length} sales records for ${brandName} location ${storeId}`);
    
    return rawData.map((record, index) => {
      // Handle different field name variations from POS systems
      const transactionId = record.transaction_id || 
                           record.TransactionID || 
                           record.order_number || 
                           record.OrderNumber || 
                           `${storeId}_${index}_${Date.now()}`;
      
      const timestamp = this.parseDateTime(
        record.timestamp || 
        record.order_time || 
        record.date || 
        record.Date ||
        new Date()
      );
      
      const totalAmount = this.parseAmount(
        record.total || 
        record.Total || 
        record.grand_total || 
        record.GrandTotal || 
        record.amount ||
        record.Amount || 
        0
      );

      return {
        transactionId: String(transactionId),
        timestamp: timestamp,
        totalAmount: totalAmount,
        items: this.parseItems(record.items || record.line_items || []),
        paymentMethod: record.payment_method || record.PaymentMethod || 'Credit Card',
        location: storeId,
        discounts: this.parseAmount(record.discount || record.Discount || 0),
        taxes: this.parseAmount(record.tax || record.Tax || record.sales_tax || 0),
        tips: this.parseAmount(record.tip || record.Tip || record.gratuity || 0)
      };
    });
  }

  transformInventoryData(rawData: any[], storeId: string, brandName: string = 'IHOP'): any[] {
    console.log(`🔄 Transforming ${rawData.length} inventory records for ${brandName} location ${storeId}`);
    
    return rawData.map((record, index) => {
      const itemId = record.item_id || 
                    record.ItemID || 
                    record.sku || 
                    record.SKU ||
                    `${storeId}_${index}`;
      
      return {
        itemId: String(itemId),
        name: record.item_name || record.ItemName || record.name || record.Name || 'Unknown Item',
        category: record.category || record.Category || this.getBrandCategory(brandName),
        quantity: this.parseAmount(record.quantity || record.Quantity || record.stock || 0),
        unit: record.unit || record.Unit || record.uom || 'each',
        costPerUnit: this.parseAmount(record.cost || record.Cost || record.unit_cost || 0),
        lastUpdated: this.parseDateTime(record.last_updated || record.LastUpdated || new Date()),
        lowStockThreshold: this.parseAmount(record.min_stock || record.reorder_point || 5),
        supplier: record.supplier || record.Supplier || 'Unknown'
      };
    });
  }

  transformLaborData(rawData: any[], storeId: string, brandName: string = 'IHOP'): any[] {
    console.log(`🔄 Transforming ${rawData.length} labor records for ${brandName} location ${storeId}`);
    
    return rawData.map((record) => {
      const clockIn = this.parseDateTime(record.clock_in || record.ClockIn || record.start_time);
      const clockOut = record.clock_out || record.ClockOut || record.end_time ? 
                       this.parseDateTime(record.clock_out || record.ClockOut || record.end_time) : 
                       undefined;
      
      const hoursWorked = record.hours_worked || 
                         record.HoursWorked || 
                         (clockOut && clockIn ? (clockOut.getTime() - clockIn.getTime()) / (1000 * 60 * 60) : 0);

      return {
        employeeId: String(record.employee_id || record.EmployeeID || record.emp_id || 'unknown'),
        employeeName: record.employee_name || record.EmployeeName || record.name || 'Unknown Employee',
        position: record.position || record.Position || record.job_title || 'Team Member',
        clockIn: clockIn,
        clockOut: clockOut,
        hoursWorked: Number(hoursWorked) || 0,
        hourlyRate: this.parseAmount(record.hourly_rate || record.HourlyRate || record.pay_rate || 15.00),
        location: storeId,
        department: record.department || record.Department || 'General'
      };
    });
  }

  private parseDateTime(value: any): Date {
    if (value instanceof Date) return value;
    if (typeof value === 'string' || typeof value === 'number') {
      const date = new Date(value);
      if (!isNaN(date.getTime())) return date;
    }
    return new Date();
  }

  private parseAmount(value: any): number {
    if (typeof value === 'number') return value;
    if (typeof value === 'string') {
      const cleaned = value.replace(/[$,\s]/g, '');
      const parsed = parseFloat(cleaned);
      return isNaN(parsed) ? 0 : parsed;
    }
    return 0;
  }

  private parseItems(itemsData: any): any[] {
    if (!Array.isArray(itemsData)) return [];
    
    return itemsData.map(item => ({
      name: item.name || item.item_name || item.menu_item || 'Unknown Item',
      category: item.category || item.Category || 'Food',
      quantity: this.parseAmount(item.quantity || item.qty || 1),
      unitPrice: this.parseAmount(item.price || item.unit_price || 0),
      totalPrice: this.parseAmount(item.total || item.line_total || 0),
      modifiers: item.modifiers || item.modifications || []
    }));
  }

  private getBrandCategory(brandName: string): string {
    const categories = {
      'IHOP': ['Pancakes', 'Waffles', 'Omelettes', 'Breakfast'],
      'Applebees': ['Appetizers', 'Burgers', 'Steaks', 'Entrees']
    };
    
    const brandCategories = categories[brandName as keyof typeof categories] || categories['IHOP'];
    return brandCategories[Math.floor(Math.random() * brandCategories.length)];
  }

  // File monitoring for real-time updates
  async watchForNewFiles(callback: (newFiles: string[]) => void): Promise<void> {
    console.log(`👀 Watching ${this.config.dataDirectory} for new files...`);
    
    // Note: In production, you'd use fs.watch() or a proper file watching library
    // This is a simplified polling approach for demonstration
    
    let lastFileList: string[] = [];
    
    const pollFiles = async () => {
      try {
        const currentFiles = await fs.readdir(this.config.dataDirectory);
        const newFiles = currentFiles.filter(file => !lastFileList.includes(file));
        
        if (newFiles.length > 0) {
          console.log(`📁 Detected ${newFiles.length} new files:`, newFiles);
          callback(newFiles);
        }
        
        lastFileList = currentFiles;
      } catch (error) {
        console.error('Error watching files:', error);
      }
    };
    
    // Poll every 30 seconds for new files
    setInterval(pollFiles, 30000);
    
    // Initial check
    await pollFiles();
  }

  // Utility method to validate file data integrity
  async validateFileData(parsedData: ParsedFileData[]): Promise<{ valid: boolean; errors: string[] }> {
    const errors: string[] = [];
    
    for (const fileData of parsedData) {
      // Check for parsing errors
      if (fileData.parseErrors.length > 0) {
        errors.push(`File ${fileData.fileName} has parsing errors: ${fileData.parseErrors.join(', ')}`);
      }
      
      // Check for empty data
      if (fileData.recordCount === 0) {
        errors.push(`File ${fileData.fileName} contains no records`);
      }
      
      // Check for old files (older than 7 days)
      const daysSinceModified = (Date.now() - fileData.lastModified.getTime()) / (1000 * 60 * 60 * 24);
      if (daysSinceModified > 7) {
        errors.push(`File ${fileData.fileName} is ${Math.floor(daysSinceModified)} days old - data may be stale`);
      }
    }
    
    return {
      valid: errors.length === 0,
      errors
    };
  }
}