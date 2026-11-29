import { View, Text, TouchableOpacity, StyleSheet, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { useState, useEffect } from 'react';
import Svg, { Path, Rect, Circle } from 'react-native-svg';
import { roomAPI } from '../services/api';

export default function RoomDetailsScreen({ route, navigation }) {
  const { roomId, room: roomParam, date, time } = route.params || {};
  const [loading, setLoading] = useState(!roomParam);
  const [room, setRoom] = useState(roomParam || null);

  useEffect(() => {
    // If we have the room object already, don't fetch
    if (roomParam) {
      setRoom(roomParam);
      setLoading(false);
      return;
    }
    
    // Otherwise fetch by ID
    if (!roomId) {
      Alert.alert('Error', 'Invalid room information');
      navigation.goBack();
      return;
    }
    fetchRoomDetails();
  }, [roomId, roomParam]);

  const fetchRoomDetails = async () => {
    try {
      setLoading(true);
      const response = await roomAPI.getRoomById(roomId);
      
      if (response.success) {
        setRoom(response.data);
      }
    } catch (error) {
      console.error('Error fetching room details:', error);
      Alert.alert('Error', error.message || 'Failed to load room details');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#5B4FED" />
          <Text style={styles.loadingText}>Loading room details...</Text>
        </View>
      </View>
    );
  }

  if (!room) {
    return (
      <View style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.errorText}>Room not found</Text>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header with Back Button */}
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.backButtonHeader}
            onPress={() => navigation.goBack()}
          >
            <Svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <Path d="M19 12H5M5 12L12 19M5 12L12 5" stroke="#1F2937" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </Svg>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Room Details</Text>
          <View style={{ width: 40 }} />
        </View>

        {/* Room Info */}
        <View style={styles.content}>
          <Text style={styles.roomName}>{room.name}</Text>
          <Text style={styles.roomLocation}>{room.block} · {room.type}</Text>

          {/* Capacity and Type */}
          <View style={styles.infoRow}>
            <View style={styles.infoItem}>
              <Svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <Circle cx="10" cy="7" r="3" stroke="#6B7280" strokeWidth="1.5" fill="none"/>
                <Path d="M4 17C4 14.2386 6.23858 12 9 12H11C13.7614 12 16 14.2386 16 17" stroke="#6B7280" strokeWidth="1.5"/>
              </Svg>
              <View>
                <Text style={styles.infoLabel}>Capacity</Text>
                <Text style={styles.infoValue}>{room.capacity}</Text>
              </View>
            </View>

            <View style={styles.infoItem}>
              <Svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <Path d="M3 3H17V17H3V3Z" stroke="#6B7280" strokeWidth="1.5" fill="none"/>
                <Path d="M3 8H17" stroke="#6B7280" strokeWidth="1.5"/>
                <Path d="M8 3V17" stroke="#6B7280" strokeWidth="1.5"/>
              </Svg>
              <View>
                <Text style={styles.infoLabel}>Type</Text>
                <Text style={styles.infoValue}>{room.type}</Text>
              </View>
            </View>
          </View>

          {/* Amenities */}
          {room.amenities && room.amenities.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <Circle cx="10" cy="10" r="7" stroke="#6B7280" strokeWidth="1.5" fill="none"/>
                  <Path d="M10 7V10L12 12" stroke="#6B7280" strokeWidth="1.5" strokeLinecap="round"/>
                </Svg>
                <Text style={styles.sectionTitle}>Amenities</Text>
              </View>
              <Text style={styles.amenitiesText}>{room.amenities.join(' · ')}</Text>
            </View>
          )}

          {/* Floor */}
          {room.floor && (
            <View style={styles.section}>
              <Text style={styles.infoLabel}>Floor</Text>
              <Text style={styles.infoValue}>{room.floor}</Text>
            </View>
          )}

          {/* Book Room Button */}
          <TouchableOpacity 
            style={styles.bookRoomButton}
            onPress={() => navigation.navigate('ConfirmBooking', { room })}
          >
            <Text style={styles.bookRoomButtonText}>Book This Room</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#9CA3AF',
    fontFamily: 'Inter_400Regular',
  },
  errorText: {
    fontSize: 16,
    color: '#EF4444',
    marginBottom: 16,
    fontFamily: 'Inter_500Medium',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 50,
    paddingHorizontal: 20,
    paddingBottom: 20,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  backButtonHeader: {
    width: 40,
    height: 40,
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    fontFamily: 'Inter_600SemiBold',
  },
  imageContainer: {
    position: 'relative',
    width: '100%',
    height: 250,
  },
  roomImage: {
    width: '100%',
    height: '100%',
  },
  backButtonOverlay: {
    position: 'absolute',
    top: 50,
    left: 20,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  bookmarkButton: {
    position: 'absolute',
    top: 50,
    right: 20,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  content: {
    padding: 20,
  },
  roomName: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 4,
    fontFamily: 'Inter_700Bold',
  },
  roomLocation: {
    fontSize: 16,
    color: '#9CA3AF',
    marginBottom: 24,
    fontFamily: 'Inter_400Regular',
  },
  infoRow: {
    flexDirection: 'row',
    gap: 40,
    marginBottom: 24,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  infoLabel: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 2,
    fontFamily: 'Inter_400Regular',
  },
  infoValue: {
    fontSize: 16,
    color: '#1F2937',
    fontFamily: 'Inter_600SemiBold',
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 12,
    fontFamily: 'Inter_600SemiBold',
  },
  amenitiesText: {
    fontSize: 15,
    color: '#9CA3AF',
    lineHeight: 22,
    fontFamily: 'Inter_400Regular',
  },
  classItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    padding: 12,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    marginBottom: 8,
  },
  classInfo: {
    flex: 1,
  },
  classTime: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 2,
    fontFamily: 'Inter_600SemiBold',
  },
  classSubject: {
    fontSize: 13,
    color: '#6B7280',
    fontFamily: 'Inter_400Regular',
  },
  bookRoomButton: {
    backgroundColor: '#5B4FED',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 12,
    marginBottom: 20,
  },
  bookRoomButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'Inter_600SemiBold',
  },
});
