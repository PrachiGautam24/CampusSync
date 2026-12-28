import { View, Text, TouchableOpacity, StyleSheet, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { useState, useEffect } from 'react';
import Svg, { Path, Rect, Circle } from 'react-native-svg';
import { activityAPI } from '../services/api';

export default function ActivityDetailsScreen({ route, navigation }) {
  const { activityId } = route.params || {};
  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState(false);
  const [activity, setActivity] = useState(null);

  useEffect(() => {
    if (!activityId) {
      Alert.alert('Error', 'Invalid activity ID');
      navigation.goBack();
      return;
    }
    fetchActivityDetails();
  }, [activityId]);

  const fetchActivityDetails = async () => {
    try {
      setLoading(true);
      const response = await activityAPI.getActivityById(activityId);
      
      if (response.success) {
        setActivity(response.activity); // Backend returns 'activity' not 'data'
      }
    } catch (error) {
      console.error('Error fetching activity details:', error);
      Alert.alert('Error', error.message || 'Failed to load activity details');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    try {
      setRegistering(true);
      const response = await activityAPI.registerForActivity(activityId);
      
      if (response.success) {
        if (typeof window !== 'undefined') {
          window.alert('You have successfully registered for this activity');
        } else {
          Alert.alert('Success', 'You have successfully registered for this activity');
        }
        await fetchActivityDetails(); // Refresh to update registration status
      } else {
        throw new Error(response.message || 'Registration failed');
      }
    } catch (error) {
      console.error('Error registering:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Failed to register for activity';
      if (typeof window !== 'undefined') {
        window.alert(errorMessage);
      } else {
        Alert.alert('Error', errorMessage);
      }
    } finally {
      setRegistering(false);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return 'Date TBA';
    
    try {
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) {
        return 'Invalid Date';
      }
      return date.toLocaleDateString('en-US', { 
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch (error) {
      return 'Invalid Date';
    }
  };

  const formatTime = (dateStr) => {
    if (!dateStr) return 'Time TBA';
    
    try {
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) {
        return 'Invalid Time';
      }
      return date.toLocaleTimeString('en-US', { 
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      });
    } catch (error) {
      return 'Invalid Time';
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#5B4FED" />
          <Text style={styles.loadingText}>Loading activity...</Text>
        </View>
      </View>
    );
  }

  if (!activity) {
    return (
      <View style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.errorText}>Activity not found</Text>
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

  const isRegistered = activity.participants?.some(p => p._id === activity.currentUserId);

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
              <Path d="M19 12H5M5 12L12 19M5 12L12 5" stroke="#5B4FED" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </Svg>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Activity Details</Text>
          <View style={{ width: 40 }} />
        </View>

        {/* Activity Details */}
        <View style={styles.content}>
          <Text style={styles.activityTitle}>{activity.title}</Text>

          {/* Category Badge */}
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryText}>{activity.category}</Text>
          </View>

          {/* Date & Time */}
          <View style={styles.detailRow}>
            <Svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <Rect x="3" y="4" width="14" height="13" rx="2" stroke="#6B7280" strokeWidth="1.5" fill="none"/>
              <Path d="M3 8H17" stroke="#6B7280" strokeWidth="1.5"/>
              <Path d="M7 2V6" stroke="#6B7280" strokeWidth="1.5" strokeLinecap="round"/>
              <Path d="M13 2V6" stroke="#6B7280" strokeWidth="1.5" strokeLinecap="round"/>
            </Svg>
            <Text style={styles.detailText}>
              {formatDate(activity.date)}
            </Text>
          </View>

          <View style={styles.detailRow}>
            <Svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <Circle cx="10" cy="10" r="7" stroke="#6B7280" strokeWidth="1.5" fill="none"/>
              <Path d="M10 6V10L13 13" stroke="#6B7280" strokeWidth="1.5" strokeLinecap="round"/>
            </Svg>
            <Text style={styles.detailText}>
              {formatTime(activity.date)}
            </Text>
          </View>

          {/* Location */}
          <View style={styles.detailRow}>
            <Svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <Path d="M10 10C11.1046 10 12 9.10457 12 8C12 6.89543 11.1046 6 10 6C8.89543 6 8 6.89543 8 8C8 9.10457 8.89543 10 10 10Z" stroke="#6B7280" strokeWidth="1.5" fill="none"/>
              <Path d="M10 2C7.23858 2 5 4.23858 5 7C5 11 10 18 10 18C10 18 15 11 15 7C15 4.23858 12.7614 2 10 2Z" stroke="#6B7280" strokeWidth="1.5" fill="none"/>
            </Svg>
            <Text style={styles.detailText}>
              {activity.location}
            </Text>
          </View>

          {/* Organizer */}
          <View style={styles.detailRow}>
            <Svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <Circle cx="10" cy="7" r="3" stroke="#6B7280" strokeWidth="1.5" fill="none"/>
              <Path d="M4 17C4 14.2386 6.23858 12 9 12H11C13.7614 12 16 14.2386 16 17" stroke="#6B7280" strokeWidth="1.5"/>
            </Svg>
            <Text style={styles.detailText}>
              Organized by: {activity.organizer?.name || 'Admin'}
            </Text>
          </View>

          {/* Participants Count */}
          {activity.maxParticipants && (
            <View style={styles.detailRow}>
              <Svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <Circle cx="7" cy="7" r="3" stroke="#6B7280" strokeWidth="1.5" fill="none"/>
                <Circle cx="13" cy="7" r="3" stroke="#6B7280" strokeWidth="1.5" fill="none"/>
                <Path d="M2 17C2 14.2386 4.23858 12 7 12C8 12 8.9 12.3 9.6 12.8M18 17C18 14.2386 15.7614 12 13 12C12 12 11.1 12.3 10.4 12.8" stroke="#6B7280" strokeWidth="1.5"/>
              </Svg>
              <Text style={styles.detailText}>
                {activity.participants?.length || 0} / {activity.maxParticipants} participants
              </Text>
            </View>
          )}

          {/* Description */}
          <Text style={styles.descriptionTitle}>Description</Text>
          <Text style={styles.description}>
            {activity.description || 'No description available'}
          </Text>

          {/* Register Button */}
          <TouchableOpacity 
            style={[
              styles.registerButton,
              (isRegistered || registering) && styles.registerButtonDisabled
            ]}
            onPress={handleRegister}
            disabled={isRegistered || registering}
          >
            {registering ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text style={styles.registerButtonText}>
                {isRegistered ? 'Already Registered' : 'Register for Activity'}
              </Text>
            )}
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
    height: 280,
  },
  activityImage: {
    width: '100%',
    height: '100%',
  },
  backButton: {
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
  shareButton: {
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
    padding: 24,
  },
  activityTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 16,
    fontFamily: 'Inter_700Bold',
  },
  categoryBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#EDE9FE',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginBottom: 20,
  },
  categoryText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#5B4FED',
    fontFamily: 'Inter_600SemiBold',
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 12,
  },
  detailText: {
    fontSize: 15,
    color: '#6B7280',
    fontFamily: 'Inter_400Regular',
    flex: 1,
  },
  descriptionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginTop: 24,
    marginBottom: 12,
    fontFamily: 'Inter_600SemiBold',
  },
  description: {
    fontSize: 15,
    color: '#9CA3AF',
    lineHeight: 24,
    marginBottom: 32,
    fontFamily: 'Inter_400Regular',
  },
  registerButton: {
    backgroundColor: '#5B4FED',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 20,
  },
  registerButtonDisabled: {
    backgroundColor: '#9CA3AF',
  },
  registerButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'Inter_600SemiBold',
  },
  addToCalendarButton: {
    backgroundColor: '#5B4FED',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 20,
  },
  addToCalendarButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'Inter_600SemiBold',
  },
});
