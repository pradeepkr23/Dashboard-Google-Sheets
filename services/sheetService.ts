
import { Order, OrderStatus, SyncStatus } from "../types";

const SHEET_ID = '1mgzJztr0XSui80Kfk7zjTNWjFULwyHUgP1VEc4ZO4bE';
const SHEET_NAME = 'Orders';
const CSV_URL = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv&sheet=${SHEET_NAME}`;

/**
 * Robustly parses "dd-mm-yyyy hh:mm" or "dd-mm-yyyy"
 */
const parseSheetDate = (dateStr: string): string => {
  try {
    if (!dateStr || dateStr === 'undefined') return new Date().toISOString();
    
    const cleanStr = dateStr.replace(/["']/g, '').trim();
    const [datePart, timePart] = cleanStr.split(' ');
    
    const dateBits = datePart.split(/[-/]/);
    if (dateBits.length !== 3) return new Date().toISOString();
    
    const day = parseInt(dateBits[0]);
    const month = parseInt(dateBits[1]);
    const year = parseInt(dateBits[2]);

    let hours = 0, minutes = 0;
    if (timePart) {
      const timeBits = timePart.split(':');
      hours = parseInt(timeBits[0]) || 0;
      minutes = parseInt(timeBits[1]) || 0;
    }

    const date = new Date(year, month - 1, day, hours, minutes);
    return isNaN(date.getTime()) ? new Date().toISOString() : date.toISOString();
  } catch (e) {
    console.error("Date Parse Error:", dateStr, e);
    return new Date().toISOString();
  }
};

export const fetchOrdersFromSheet = async (): Promise<Order[]> => {
  try {
    const response = await fetch(`${CSV_URL}&t=${Date.now()}`);
    const csvText = await response.text();
    const rows = csvText.split('\n').slice(1);
    
    return rows.map((row, index): Order | null => {
      if (!row.trim()) return null;
      const columns = row.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/).map(col => col.replace(/^"|"$/g, '').trim());
      if (columns.length < 6) return null;

      const [customerName, foodItem, quantity, orderDate, status, tableNumber, delivered] = columns;

      return {
        id: `row-${index + 2}`, 
        customerName: customerName || 'Guest',
        foodItem: foodItem || 'Unknown Item',
        quantity: parseInt(quantity) || 1,
        orderDate: parseSheetDate(orderDate),
        status: (status as OrderStatus) || OrderStatus.PENDING,
        tableNumber: tableNumber || 'N/A',
        delivered: (delivered === 'Yes' ? 'Yes' : 'No') as 'Yes' | 'No',
        syncStatus: 'idle' as SyncStatus
      };
    }).filter((o): o is Order => o !== null);
  } catch (error) {
    console.error("Error fetching sheet data:", error);
    return [];
  }
};

/**
 * Sends payload to n8n Webhook. Keys are mapped to your Google Sheet column names.
 */
export const updateOrderInSheet = async (order: Order, deliveryStatus: 'Yes' | 'No', webhookUrl: string) => {
  if (!webhookUrl || !webhookUrl.startsWith('http')) {
    return false;
  }

  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        "Customer Name": order.customerName,
        "Food Item": order.foodItem,
        "Table Number": order.tableNumber,
        "Delivered": deliveryStatus,
        "Status": "Completed",
        "updateTime": new Date().toISOString()
      }),
    });

    return response.ok;
  } catch (error) {
    console.error("Webhook Sync Failed:", error);
    return false;
  }
};
