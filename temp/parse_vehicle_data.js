const fs = require('fs');
const protobuf = require('protobufjs');

// GTFS Realtime Vehicle Position protobuf schema
const gtfsRealtimeSchema = `
syntax = "proto2";

message FeedMessage {
  required FeedHeader header = 1;
  repeated FeedEntity entity = 2;
}

message FeedHeader {
  required string gtfs_realtime_version = 1;
  optional uint64 timestamp = 2;
}

message FeedEntity {
  required string id = 1;
  optional VehiclePosition vehicle = 2;
}

message VehiclePosition {
  optional TripDescriptor trip = 1;
  optional VehicleDescriptor vehicle = 2;
  optional Position position = 3;
  optional uint32 current_stop_sequence = 4;
  optional string stop_id = 5;
  optional VehicleStopStatus current_status = 6;
  optional uint64 timestamp = 7;
}

message TripDescriptor {
  optional string trip_id = 1;
  optional string route_id = 2;
  optional uint32 direction_id = 3;
  optional string start_time = 4;
  optional string start_date = 5;
}

message VehicleDescriptor {
  optional string id = 1;
  optional string label = 2;
  optional string license_plate = 3;
}

message Position {
  required float latitude = 1;
  required float longitude = 2;
  optional float bearing = 3;
  optional double odometer = 4;
  optional float speed = 5;
}

enum VehicleStopStatus {
  INCOMING_AT = 0;
  STOPPED_AT = 1;
  IN_TRANSIT_TO = 2;
}
`;

async function parseVehicleData() {
  try {
    // Parse the protobuf schema
    const root = protobuf.parse(gtfsRealtimeSchema).root;
    const FeedMessage = root.lookupType('FeedMessage');
    
    // Read the binary data
    const data = fs.readFileSync('vehicle_positions.pb');
    
    // Decode the message
    const message = FeedMessage.decode(data);
    const object = FeedMessage.toObject(message, {
      longs: String,
      enums: String,
      bytes: String,
    });
    
    console.log('=== DELHI METRO VEHICLE POSITIONS DATA ===\n');
    console.log('Header:', object.header);
    console.log('\nTotal Vehicles:', object.entity.length);
    
    // Sample first 5 vehicles
    console.log('\n=== SAMPLE VEHICLE DATA ===');
    object.entity.slice(0, 5).forEach((entity, index) => {
      console.log(`\nVehicle ${index + 1}:`);
      console.log('  ID:', entity.id);
      console.log('  Full Entity:', JSON.stringify(entity, null, 2));
    });
    
    // Check what fields are actually populated
    console.log('\n=== DATA STRUCTURE ANALYSIS ===');
    const sampleEntity = object.entity[0];
    console.log('Sample entity keys:', Object.keys(sampleEntity));
    if (sampleEntity.vehicle) {
      console.log('Vehicle object keys:', Object.keys(sampleEntity.vehicle));
    }
    
    // Count non-empty entities
    const entitiesWithVehicleData = object.entity.filter(e => e.vehicle).length;
    const entitiesWithPositions = object.entity.filter(e => e.vehicle && e.vehicle.position).length;
    const entitiesWithTrips = object.entity.filter(e => e.vehicle && e.vehicle.trip).length;
    
    console.log(`\nEntities with vehicle data: ${entitiesWithVehicleData}`);
    console.log(`Entities with positions: ${entitiesWithPositions}`);
    console.log(`Entities with trip data: ${entitiesWithTrips}`);
    
    // Analyze route distribution
    const routes = {};
    object.entity.forEach(entity => {
      if (entity.vehicle && entity.vehicle.trip && entity.vehicle.trip.routeId) {
        const routeId = entity.vehicle.trip.routeId;
        routes[routeId] = (routes[routeId] || 0) + 1;
      }
    });
    
    console.log('\n=== ROUTE DISTRIBUTION ===');
    Object.entries(routes).forEach(([routeId, count]) => {
      console.log(`${routeId}: ${count} vehicles`);
    });
    
  } catch (error) {
    console.error('Error parsing data:', error.message);
  }
}

parseVehicleData();
