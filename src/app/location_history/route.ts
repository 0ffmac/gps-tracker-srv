import { NextResponse } from 'next/server';
import { loadLocations } from '@/lib/location-storage';

export async function GET() {
    try {
        const rawLocations = loadLocations();

        // 🔑 FIX: Map the snake_case device_id from the JSON file to camelCase deviceId 
        //         for the client component (DashboardPage)
        const locations = rawLocations.map(loc => ({
            latitude: loc.latitude,
            longitude: loc.longitude,
            deviceId: loc.device_id, // Mapping done here
            timestamp: loc.timestamp,
            // (Note: The dashboard client code might also require an 'id' field, 
            // but we'll use the timestamp as a temporary unique key if needed)
            id: loc.timestamp, 
        }));

        return NextResponse.json({ 
            locations: locations, 
            total_points: locations.length 
        });

    } catch (error) {
        console.error("GET /location_history failed:", error);
        return NextResponse.json({ message: "Failed to retrieve locations" }, { status: 500 });
    }
}