import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert, ActivityIndicator, TextInput, Modal } from 'react-native';
import { useState } from 'react';
import Svg, { Path, Rect, Circle } from 'react-native-svg';
import { bookingAPI } from '../services/api';

export default function ConfirmBookingScreen({ route, navigation }) {
  const { room } = route.params;
  const [selectedPurpose, setSelectedPurpose] = useState('Study / Group Work');
  const [showPurposePicker, setShowPurposePicker] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [booking, setBooking] = useState({
    date: new Date().toISOString().split('T')[0],
    startTime: '09:00',
    endTime: '10:00',
    purpose: 'Study / Group Work'
  });
  const [creating, setCreating] = useState(false);

  const purposes = [
    'Study / Group Work',
    'Project Discussion',
    'Meeting',
    'Presentation Practice',
    'Workshop',
    'Lecture',
    'Other',
  ];

  const handleConfirmBooking = async () => {
    try {
      // Validate inputs
      if (!booking.date || !booking.startTime || !booking.endTime) {
        Alert.alert('Error', 'Please fill all fields');
        return;
      }

      setCreating(true);
      const response = await bookingAPI.createBooking({
        room: room._id,
        date: booking.date,
        startTime: booking.startTime,
        endTime: booking.endTime,
        purpose: selectedPurpose
      });

      if (response.success) {
        setShowSuccessModal(true);
      }
    } catch (error) {
      console.error('Error creating booking:', error);
      Alert.alert('Error', error.message || 'Failed to create booking');
    } finally {
      setCreating(false);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity 
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            <Svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <Path d="M19 12H5M5 12L12 19M5 12L12 5" stroke="#5B4FED" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </Svg>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Confirm Booking</Text>
          <View style={{ width: 24 }} />
        </View>

        {/* Room Info Card */}
        <View style={styles.roomCard}>
          <View style={styles.roomIconContainer}>
            <Svg width="28" height="28" viewBox="0 0 28 28" fill="none">
              <Rect x="4" y="6" width="20" height="16" rx="2" stroke="#5B4FED" strokeWidth="2" fill="none"/>
              <Path d="M4 10H24" stroke="#5B4FED" strokeWidth="2"/>
              <Path d="M14 6V22" stroke="#5B4FED" strokeWidth="2"/>
            </Svg>
          </View>
          <View style={styles.roomCardInfo}>
            <Text style={styles.roomCardName}>{room.name}</Text>
            <Text style={styles.roomCardDetails}>{room.block} · {room.type}</Text>
          </View>
        </View>

        {/* Booking Details Form */}
        <View style={styles.bookingDetails}>
          <Text style={styles.formLabel}>Date</Text>
          <TextInput
            style={styles.input}
            value={booking.date}
            onChangeText={(text) => setBooking({...booking, date: text})}
            placeholder="YYYY-MM-DD"
            placeholderTextColor="#9CA3AF"
          />

          <Text style={styles.formLabel}>Start Time</Text>
          <TextInput
            style={styles.input}
            value={booking.startTime}
            onChangeText={(text) => setBooking({...booking, startTime: text})}
            placeholder="HH:MM (24hr format)"
            placeholderTextColor="#9CA3AF"
          />

          <Text style={styles.formLabel}>End Time</Text>
          <TextInput
            style={styles.input}
            value={booking.endTime}
            onChangeText={(text) => setBooking({...booking, endTime: text})}
            placeholder="HH:MM (24hr format)"
            placeholderTextColor="#9CA3AF"
          />
        </View>

        {/* Purpose Selection */}
        <View style={styles.purposeSection}>
          <Text style={styles.purposeLabel}>Purpose</Text>
          <TouchableOpacity 
            style={styles.purposeDropdown}
            onPress={() => setShowPurposePicker(!showPurposePicker)}
          >
            <Text style={styles.purposeText}>{selectedPurpose}</Text>
            <Svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <Path d="M5 7.5L10 12.5L15 7.5" stroke="#6B7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </Svg>
          </TouchableOpacity>

          {/* Purpose Options */}
          {showPurposePicker && (
            <View style={styles.purposeOptions}>
              {purposes.map((purpose, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.purposeOption,
                    selectedPurpose === purpose && styles.purposeOptionSelected,
                  ]}
                  onPress={() => {
                    setSelectedPurpose(purpose);
                    setShowPurposePicker(false);
                  }}
                >
                  <Text style={[
                    styles.purposeOptionText,
                    selectedPurpose === purpose && styles.purposeOptionTextSelected,
                  ]}>
                    {purpose}
                  </Text>
                  {selectedPurpose === purpose && (
                    <Svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                      <Path d="M16 6L7.5 14.5L4 11" stroke="#5B4FED" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </Svg>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        {/* Confirm Button */}
        <TouchableOpacity 
          style={[styles.confirmButton, creating && styles.confirmButtonDisabled]}
          onPress={handleConfirmBooking}
          disabled={creating}
        >
          {creating ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text style={styles.confirmButtonText}>Confirm Booking</Text>
          )}
        </TouchableOpacity>

        {/* Disclaimer */}
        <Text style={styles.disclaimer}>
          Booking is subject to timetable and availability rules.
        </Text>
      </ScrollView>

      {/* Success Modal */}
      <Modal
        visible={showSuccessModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowSuccessModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.successModal}>
            {/* Success Icon */}
            <View style={styles.successIconContainer}>
              <Svg width="80" height="80" viewBox="0 0 80 80" fill="none">
                <Circle cx="40" cy="40" r="40" fill="#10B981" opacity="0.1"/>
                <Circle cx="40" cy="40" r="32" fill="#10B981"/>
                <Path 
                  d="M25 40L35 50L55 30" 
                  stroke="white" 
                  strokeWidth="4" 
                  strokeLinecap="round" 
                  strokeLinejoin="round"
                />
              </Svg>
            </View>

            {/* Success Message */}
            <Text style={styles.successTitle}>Booking Confirmed!</Text>
            <Text style={styles.successMessage}>
              Room <Text style={styles.boldText}>{room.roomNumber}</Text> ({room.block}) has been successfully booked for:
            </Text>

            {/* Booking Details */}
            <View style={styles.successDetails}>
              <View style={styles.successDetailRow}>
                <Svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <Rect x="3" y="4" width="14" height="13" rx="2" stroke="#6B7280" strokeWidth="1.5" fill="none"/>
                  <Path d="M3 8H17" stroke="#6B7280" strokeWidth="1.5"/>
                </Svg>
                <Text style={styles.successDetailText}>{booking.date}</Text>
              </View>
              <View style={styles.successDetailRow}>
                <Svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <Circle cx="10" cy="10" r="7" stroke="#6B7280" strokeWidth="1.5" fill="none"/>
                  <Path d="M10 6V10L13 13" stroke="#6B7280" strokeWidth="1.5" strokeLinecap="round"/>
                </Svg>
                <Text style={styles.successDetailText}>{booking.startTime} - {booking.endTime}</Text>
              </View>
              <View style={styles.successDetailRow}>
                <Svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <Path d="M10 2C5.58 2 2 5.58 2 10s3.58 8 8 8 8-3.58 8-8-3.58-8-8-8zm0 11c-2.21 0-4-1.79-4-4s1.79-4 4-4 4 1.79 4 4-1.79 4-4 4z" fill="#6B7280"/>
                </Svg>
                <Text style={styles.successDetailText}>{selectedPurpose}</Text>
              </View>
            </View>

            <View style={styles.successNote}>
              <Text style={styles.successNoteText}>
                ✓ This room is now marked as unavailable for other users during this time slot.
              </Text>
            </View>

            {/* Action Buttons */}
            <View style={styles.successButtons}>
              <TouchableOpacity
                style={styles.successButtonSecondary}
                onPress={() => {
                  setShowSuccessModal(false);
                  navigation.navigate('RoomFinder');
                }}
              >
                <Text style={styles.successButtonSecondaryText}>View My Bookings</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.successButtonPrimary}
                onPress={() => {
                  setShowSuccessModal(false);
                  navigation.navigate('Dashboard');
                }}
              >
                <Text style={styles.successButtonPrimaryText}>Done</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 50,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
    fontFamily: 'Inter_700Bold',
  },
  roomCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    marginHorizontal: 20,
    padding: 20,
    borderRadius: 16,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  roomIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  roomCardInfo: {
    flex: 1,
  },
  roomCardName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 4,
    fontFamily: 'Inter_700Bold',
  },
  roomCardDetails: {
    fontSize: 14,
    color: '#9CA3AF',
    fontFamily: 'Inter_400Regular',
  },
  bookingDetails: {
    backgroundColor: 'white',
    marginHorizontal: 20,
    padding: 20,
    borderRadius: 16,
    marginBottom: 20,
  },
  formLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 8,
    marginTop: 12,
    fontFamily: 'Inter_600SemiBold',
  },
  input: {
    backgroundColor: '#F9FAFB',
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 15,
    color: '#1F2937',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    fontFamily: 'Inter_400Regular',
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  detailTextContainer: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
    fontFamily: 'Inter_600SemiBold',
  },
  detailTime: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 8,
    fontFamily: 'Inter_400Regular',
  },
  detailNote: {
    fontSize: 13,
    color: '#10B981',
    fontFamily: 'Inter_500Medium',
  },
  purposeSection: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  purposeLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 8,
    fontFamily: 'Inter_600SemiBold',
  },
  purposeDropdown: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  purposeText: {
    fontSize: 16,
    color: '#1F2937',
    fontFamily: 'Inter_400Regular',
  },
  purposeOptions: {
    backgroundColor: 'white',
    borderRadius: 12,
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    overflow: 'hidden',
  },
  purposeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  purposeOptionSelected: {
    backgroundColor: '#F9FAFB',
  },
  purposeOptionText: {
    fontSize: 15,
    color: '#6B7280',
    fontFamily: 'Inter_400Regular',
  },
  purposeOptionTextSelected: {
    color: '#5B4FED',
    fontFamily: 'Inter_600SemiBold',
  },
  confirmButton: {
    backgroundColor: '#5B4FED',
    marginHorizontal: 20,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 16,
  },
  confirmButtonDisabled: {
    backgroundColor: '#9CA3AF',
  },
  confirmButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'Inter_600SemiBold',
  },
  disclaimer: {
    textAlign: 'center',
    fontSize: 12,
    color: '#9CA3AF',
    paddingHorizontal: 40,
    marginBottom: 40,
    fontFamily: 'Inter_400Regular',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  successModal: {
    backgroundColor: 'white',
    borderRadius: 24,
    padding: 32,
    width: '100%',
    maxWidth: 400,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.25,
    shadowRadius: 25,
    elevation: 10,
  },
  successIconContainer: {
    marginBottom: 24,
  },
  successTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 12,
    fontFamily: 'Inter_700Bold',
  },
  successMessage: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 24,
    fontFamily: 'Inter_400Regular',
  },
  boldText: {
    fontWeight: '700',
    color: '#1F2937',
    fontFamily: 'Inter_700Bold',
  },
  successDetails: {
    width: '100%',
    backgroundColor: '#F9FAFB',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    gap: 16,
  },
  successDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  successDetailText: {
    fontSize: 15,
    color: '#1F2937',
    fontFamily: 'Inter_500Medium',
  },
  successNote: {
    backgroundColor: '#D1FAE5',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    width: '100%',
  },
  successNoteText: {
    fontSize: 14,
    color: '#065F46',
    textAlign: 'center',
    fontFamily: 'Inter_500Medium',
  },
  successButtons: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  successButtonPrimary: {
    flex: 1,
    backgroundColor: '#5B4FED',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  successButtonPrimaryText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'Inter_600SemiBold',
  },
  successButtonSecondary: {
    flex: 1,
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  successButtonSecondaryText: {
    color: '#5B4FED',
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'Inter_600SemiBold',
  },
});
