// src/app/(dashboard)/dashboard/page.tsx

"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import {
  MapPin,
  Clock,
  Activity,
  TrendingUp,
  Navigation,
  LogOut,
} from "lucide-react";
import { signOut } from "next-auth/react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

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

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [locations, setLocations] = useState<Location[]>([]);
  const [currentLocation, setCurrentLocation] = useState<Location | null>(null);
  const [stats, setStats] = useState({
    totalPoints: 0,
    distance: 0,
    duration: 0,
  });

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  useEffect(() => {
    fetchLocationHistory();
    const interval = setInterval(fetchLocationHistory, 5000);
    return () => clearInterval(interval);
  }, []);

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
  }, []);

  const fetchLocationHistory = async () => {
    try {
      const res = await fetch("/api/locations");
      const data = await res.json();
      if (data.locations) {
        setLocations(data.locations);
        setStats({
          totalPoints: data.locations.length,
          distance: calculateDistance(data.locations),
          duration: calculateDuration(data.locations),
        });
        if (data.locations.length > 0) {
          setCurrentLocation(data.locations[data.locations.length - 1]);
        }
      }
    } catch (error) {
      console.error("Failed to fetch locations:", error);
    }
  };

  const updateLocation = async (latitude: number, longitude: number) => {
    try {
      await fetch("/api/locations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          latitude,
          longitude,
          deviceId: navigator.userAgent,
        }),
      });
      fetchLocationHistory();
    } catch (error) {
      console.error("Failed to update location:", error);
    }
  };

  const calculateDistance = (locs: Location[]) => {
    if (locs.length < 2) return 0;
    let total = 0;
    for (let i = 1; i < locs.length; i++) {
      const lat1 = locs[i - 1].latitude;
      const lon1 = locs[i - 1].longitude;
      const lat2 = locs[i].latitude;
      const lon2 = locs[i].longitude;
      total += haversineDistance(lat1, lon1, lat2, lon2);
    }
    return total;
  };

  const haversineDistance = (
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ) => {
    const R = 6371;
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

  const calculateDuration = (locs: Location[]) => {
    if (locs.length < 2) return 0;
    const first = new Date(locs[0].timestamp).getTime();
    const last = new Date(locs[locs.length - 1].timestamp).getTime();
    return Math.floor((last - first) / 1000 / 60);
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

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8 pt-20">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-surface backdrop-blur-sm rounded-2xl p-6 border border-white/10"
          >
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gold-500/20 rounded-xl">
                <MapPin className="w-6 h-6 text-gold-400" />
              </div>
              <div>
                <p className="text-gray-400 text-sm">Total Points</p>
                <p className="text-2xl font-bold text-white">
                  {stats.totalPoints}
                </p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-surface backdrop-blur-sm rounded-2xl p-6 border border-white/10"
          >
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gold-500/20 rounded-xl">
                <TrendingUp className="w-6 h-6 text-gold-400" />
              </div>
              <div>
                <p className="text-gray-400 text-sm">Distance</p>
                <p className="text-2xl font-bold text-white">
                  {stats.distance.toFixed(2)} km
                </p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-surface backdrop-blur-sm rounded-2xl p-6 border border-white/10"
          >
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gold-500/20 rounded-xl">
                <Clock className="w-6 h-6 text-gold-400" />
              </div>
              <div>
                <p className="text-gray-400 text-sm">Duration</p>
                <p className="text-2xl font-bold text-white">
                  {stats.duration} min
                </p>
              </div>
            </div>
          </motion.div>
        </div>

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
              <p className="text-gray-400">Real-time location updates</p>
            </div>
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-green-400 animate-pulse" />
              <span className="text-green-400 font-medium">Active</span>
            </div>
          </div>
          <div className="h-[600px] rounded-xl overflow-hidden">
            <Map locations={locations} currentLocation={currentLocation} />
          </div>
        </motion.div>

        {/* Current Location Info */}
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