import * as fs from 'fs';
import * as path from 'path';

// Define the location of the data file relative to the project root
const JSON_FILE = path.resolve(process.cwd(), 'locations.json');

// Interface for type safety
interface Location {
    latitude: number;
    longitude: number;
    device_id: string; // The simulator uses device_id
    timestamp: string;
}

// Loads locations from the JSON file
export function loadLocations(): Location[] {
    if (!fs.existsSync(JSON_FILE)) {
        // If the file doesn't exist, return empty array immediately
        return []; 
    }
    try {
        const data = fs.readFileSync(JSON_FILE, 'utf-8');
        // Handle empty or invalid JSON file content
        return data ? JSON.parse(data) : [];
    } catch (e) {
        console.error("Error loading locations.json:", e);
        return [];
    }
}

// Saves the entire locations array to the JSON file
export function saveLocations(locations: Location[]): void {
    try {
        const data = JSON.stringify(locations, null, 4);
        // Using fs.writeFileSync is synchronous and ensures the write happens before the API returns.
        fs.writeFileSync(JSON_FILE, data, 'utf-8');
    } catch (e) {
        console.error("Error saving locations.json:", e);
    }
}