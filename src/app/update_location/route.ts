import { NextResponse } from 'next/server';
import { loadLocations, saveLocations } from '@/lib/location-storage';
import { DateTime } from 'luxon'; // Use a standard datetime library if available, otherwise native Date

// Handler for POST requests (Receiving location updates)
export async function POST(request: Request) {
    try {
        const data = await request.json();

        // Validate required fields (matching the simulator's payload)
        const latitude = parseFloat(data.latitude);
        const longitude = parseFloat(data.longitude);
        const device_id = data.device_id; 

        if (isNaN(latitude) || isNaN(longitude) || !device_id) {
            return NextResponse.json({ message: "Invalid location data" }, { status: 400 });
        }
        
        // Create new entry
        const newEntry = {
            latitude,
            longitude,
            device_id: device_id,
            // Use current time if timestamp isn't provided/reliable
            timestamp: DateTime.now().toUTC().toISO(), 
        };

        const locations = loadLocations();
        locations.push(newEntry);
        saveLocations(locations);

        return NextResponse.json({ status: "ok", message: "Location saved" }, { status: 200 });

    } catch (error) {
        console.error("POST /update_location failed:", error);
        return NextResponse.json({ message: "Failed to process location update" }, { status: 500 });
    }
}