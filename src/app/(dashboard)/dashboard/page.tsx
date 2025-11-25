// src/app/(dashboard)/dashboard/page.tsx

"use client";

import { useEffect, useState, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import {
  MapPin,
  Clock,
  TrendingUp,
  Activity,
  Download, // Added Download icon for the new section
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

const TRACKED_DEVICE_ID = "simulator_01";

// Dynamic Map import
const Map = dynamic(() => import("@/components/Map"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center bg-slate-900 rounded-2xl">
      <div className="text-white">Loading map...</div>
    </div>
  ),
});

interface Location {
  id: string;
  latitude: number;
  longitude: number;
  deviceId: string | null;
  timestamp: string;
}

// Haversine Distance Helper (for calculating stats)
const haversineDistance = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
) => {
  const R = 6371; // Radius of Earth in kilometers
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

export default function DashboardPage() {
  const { status } = useSession();
  const router = useRouter();
  const [locations, setLocations] = useState<Location[]>([]);
  const [currentLocation, setCurrentLocation] = useState<Location | null>(null);
  const [availableDates, setAvailableDates] = useState<string[]>([]);
  const [selectedDate, setSelectedDate] = useState<string | null>(null); // 🔑 Controls which route is shown
  const [stats, setStats] = useState({
    totalPoints: 0,
    distance: 0,
    duration: 0,
  });

  // 1. Authentication Check
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  // 2. Stats Calculation Helpers
  const calculateDistance = (locs: Location[]) => {
    if (locs.length < 2) return 0;
    let total = 0;
    for (let i = 1; i < locs.length; i++) {
      total += haversineDistance(
        locs[i - 1].latitude, locs[i - 1].longitude,
        locs[i].latitude, locs[i].longitude
      );
    }
    return total;
  };

  const calculateDuration = (locs: Location[]) => {
    if (locs.length < 2) return 0;
    const first = new Date(locs[0].timestamp).getTime();
    const last = new Date(locs[locs.length - 1].timestamp).getTime();
    return Math.floor((last - first) / 1000 / 60);
  };

  // 3. Location Update (Geolocation watch)
  const updateLocation = useCallback(async (latitude: number, longitude: number) => {
    try {
      await fetch("/update_location", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          latitude, 
          longitude, 
          device_id: navigator.userAgent, 
          timestamp: new Date().toISOString(),
        }),
      });
    } catch (error) {
      console.error("Failed to update location:", error);
    }
  }, []);

  // 4. Data Fetching and Filtering Logic
  const fetchLocationHistory = useCallback(async () => {
    try {
      const res = await fetch("/location_history"); 
      if (!res.ok) throw new Error("Failed to fetch history");
      
      const data = await res.json();
      const allLocations: Location[] = data.locations;

      // Filter 1: Only get points from the simulator
      const simulatorLocations = allLocations.filter(
          loc => loc.deviceId === TRACKED_DEVICE_ID
      );
      
      // 🔑 Get all unique dates from the simulator data
      const dates = new Set<string>();
      simulatorLocations.forEach(loc => {
          dates.add(loc.timestamp.substring(0, 10)); // YYYY-MM-DD
      });
      setAvailableDates(Array.from(dates).sort().reverse());

      // Filter 2: Apply date selection
      let locationsToShow: Location[] = [];
      
      if (selectedDate) {
          // If a date is selected, filter by that date
          locationsToShow = simulatorLocations.filter(
              loc => loc.timestamp.startsWith(selectedDate)
          );
      } else {
          // 🔑 If nothing is selected (default), use the latest day for stats, but show a blank map.
          const latestDate = Array.from(dates).sort().reverse()[0];
          
          if (latestDate) {
            // Filter by the latest date just to calculate the most recent stats
            locationsToShow = simulatorLocations.filter(
                loc => loc.timestamp.startsWith(latestDate)
            );
          }
      }

      // 🔑 Update locations for the map (empty if selectedDate is null)
      setLocations(selectedDate ? locationsToShow : []); 
      
      // Update stats and current location (regardless of map state)
      if (locationsToShow.length > 0) {
          const lastLoc = locationsToShow[locationsToShow.length - 1];
          setCurrentLocation(lastLoc); 
          
          setStats({
              totalPoints: locationsToShow.length,
              distance: calculateDistance(locationsToShow),
              duration: calculateDuration(locationsToShow),
          });
      } else {
          setStats({ totalPoints: 0, distance: 0, duration: 0 });
          setCurrentLocation(null);
      }
      
    } catch (error) {
      console.error("Fetch Error:", error);
    }
  }, [selectedDate]); // Dependency on selectedDate ensures fetch runs when dropdown changes

  // 5. Setup Intervals and Geolocation Watch
  useEffect(() => {
    fetchLocationHistory();
    const interval = setInterval(fetchLocationHistory, 5000);
    return () => clearInterval(interval);
  }, [fetchLocationHistory]); 

  useEffect(() => {
    if ("geolocation" in navigator) {
      const watchId = navigator.geolocation.watchPosition(
        (position) => {
          updateLocation(position.coords.latitude, position.coords.longitude);
        },
        (error) => console.error("Geolocation error:", error),
        { enableHighAccuracy: true, maximumAge: 0 }
      );
      return () => navigator.geolocation.clearWatch(watchId);
    }
  }, [updateLocation]);

  // 6. Handler for History Dropdown
  const handleDateSelect = (date: string) => {
    // If user selects the default empty option, set selectedDate to null
    setSelectedDate(date || null); 
  };


  if (status === "loading") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-white selection:bg-gold-500/30 selection:text-gold-200">
      <Navbar />

      <main className="max-w-7xl mx-auto px-6 py-8 pt-20">
        
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* ... (Motion divs for Total Points, Distance, Duration - unchanged) ... */}
          {/* ... Stats JSX here ... */}
        </div>

        {/* 🔑 NEW: Download Client App Section */}
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mb-8 p-6 bg-gold-900/20 rounded-2xl border border-gold-400/20 flex justify-between items-center flex-wrap"
        >
            <div>
                <h3 className="text-xl font-semibold text-gold-200">
                    Enable Real-Time Tracking
                </h3>
                <p className="text-gold-300/80 text-sm">
                    Download the Guardian Client App to send live location data from your device.
                </p>
            </div>
            <a
                href="/downloads/GuardianClient.apk"
                download
                className="mt-4 md:mt-0 px-6 py-2 bg-gold-500 text-black font-bold rounded-lg hover:bg-gold-400 transition-colors flex items-center gap-2"
            >
                <Download className="w-5 h-5" />
                Download Client App
            </a>
        </motion.div>


        {/* 🔑 NEW: History Selector */}
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
            className="mb-6 flex flex-col md:flex-row md:items-center justify-between"
        >
            <h2 className="text-2xl font-bold text-white mb-2 md:mb-0">Tracking History</h2>
            <div>
              <label htmlFor="history-select" className="text-gray-400 sr-only">
                View Tracking History
              </label>
              <select
                id="history-select"
                onChange={(e) => handleDateSelect(e.target.value)}
                value={selectedDate || ''}
                className="w-full md:w-64 p-3 bg-surface border border-white/10 rounded-lg text-white appearance-none cursor-pointer focus:ring-gold-500 focus:border-gold-500"
              >
                <option value="">
                    --- Select a Day to Visualize --- 
                </option>
                {availableDates.map((date) => (
                  <option key={date} value={date}>
                    Route on {new Date(date).toDateString()}
                  </option>
                ))}
              </select>
            </div>
        </motion.div>


        {/* Map Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-surface backdrop-blur-sm rounded-2xl p-6 border border-white/10"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-white">Live Tracking</h2>
              <p className="text-gray-400">
                {selectedDate ? `Route for ${new Date(selectedDate).toDateString()}` : "Select a day from history above to view the route."}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-green-400 animate-pulse" />
              <span className="text-green-400 font-medium">Active</span>
            </div>
          </div>
          <div className="h-[600px] rounded-xl overflow-hidden">
            {/* Map is passed the conditionally filtered data */}
            <Map locations={locations} currentLocation={currentLocation} />
          </div>
        </motion.div>

        {currentLocation && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="mt-6 bg-surface backdrop-blur-sm rounded-2xl p-6 border border-white/10"
          >
            <h3 className="text-lg font-semibold text-white mb-4">
              Current Location
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <p className="text-gray-400 text-sm">Latitude</p>
                <p className="text-white font-mono">
                  {currentLocation.latitude.toFixed(6)}
                </p>
              </div>
              <div>
                <p className="text-gray-400 text-sm">Longitude</p>
                <p className="text-white font-mono">
                  {currentLocation.longitude.toFixed(6)}
                </p>
              </div>
              <div>
                <p className="text-gray-400 text-sm">Last Updated</p>
                <p className="text-white">
                  {new Date(currentLocation.timestamp).toLocaleString()}
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </main>
      <Footer />
    </div>
        
  );
}