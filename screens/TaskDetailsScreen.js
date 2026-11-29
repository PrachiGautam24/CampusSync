import { View, Text, TouchableOpacity, StyleSheet, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { useState, useEffect } from 'react';
import Svg, { Path, Rect } from 'react-native-svg';
import { taskAPI } from '../services/api';

export default function TaskDetailsScreen({ route, navigation }) {
  const { taskId } = route.params || {};
  const [loading, setLoading] = useState(true);
  const [accepting, setAccepting] = useState(false);
  const [task, setTask] = useState(null);

  useEffect(() => {
    if (!taskId) {
      Alert.alert('Error', 'Invalid task ID');
      navigation.goBack();
      return;
    }
    fetchTaskDetails();
  }, [taskId]);

  const fetchTaskDetails = async () => {
    try {
      setLoading(true);
      const response = await taskAPI.getTaskById(taskId);
      
      if (response.success) {
        setTask(response.data);
      }
    } catch (error) {
      console.error('Error fetching task details:', error);
      Alert.alert('Error', error.message || 'Failed to load task details');
    } finally {
      setLoading(false);
    }
  };

  const handleAcceptTask = async () => {
    try {
      setAccepting(true);
      const response = await taskAPI.acceptTask(taskId);
      
      if (response.success) {
        Alert.alert('Success', 'You have accepted this task!');
        await fetchTaskDetails();
      }
    } catch (error) {
      console.error('Error accepting task:', error);
      Alert.alert('Error', error.message || 'Failed to accept task');
    } finally {
      setAccepting(false);
    }
  };

  const handleCompleteTask = async () => {
    try {
      const response = await taskAPI.completeTask(taskId, {
        completionNotes: 'Task completed successfully'
      });
      
      if (response.success) {
        Alert.alert('Success', 'Task marked as completed!');
        await fetchTaskDetails();
      }
    } catch (error) {
      console.error('Error completing task:', error);
      Alert.alert('Error', error.message || 'Failed to complete task');
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#5B4FED" />
          <Text style={styles.loadingText}>Loading task...</Text>
        </View>
      </View>
    );
  }

  if (!task) {
    return (
      <View style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.errorText}>Task not found</Text>
        </View>
      </View>
    );
  }

  const isCreator = task.createdBy?._id === task.currentUserId;
  const isAccepted = task.status === 'in_progress' || task.status === 'completed';

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <Path d="M19 12H5M5 12L12 19M5 12L12 5" stroke="#5B4FED" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </Svg>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Task Details</Text>
          <View style={{ width: 24 }} />
        </View>

        {/* Content */}
        <View style={styles.content}>
          {/* Task Header */}
          <View style={styles.taskHeader}>
            <View style={styles.taskIconContainer}>
              <Svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                <Rect x="4" y="4" width="20" height="20" rx="2" stroke="#5B4FED" strokeWidth="2" fill="none"/>
                <Path d="M10 14L13 17L18 12" stroke="#5B4FED" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </Svg>
            </View>
            <View style={styles.taskHeaderInfo}>
              <Text style={styles.taskTitle}>{task.title}</Text>
              <Text style={styles.taskMeta}>
                <Text style={styles.taskDepartment}>{task.department}</Text>
                <Text style={styles.taskPriorityText}> · {task.priority} · {task.status}</Text>
              </Text>
            </View>
          </View>

          {/* Description */}
          <Text style={styles.description}>{task.description}</Text>

          {/* Posted By */}
          <View style={styles.postedBySection}>
            <Text style={styles.sectionTitle}>Posted by</Text>
            <View style={styles.userCard}>
              <View style={styles.userPlaceholder}>
                <Text style={styles.userPlaceholderText}>
                  {task.createdBy?.name?.charAt(0).toUpperCase() || 'U'}
                </Text>
              </View>
              <View style={styles.userInfo}>
                <Text style={styles.userName}>{task.createdBy?.name || 'Unknown'}</Text>
                <Text style={styles.userRole}>{task.createdBy?.role || 'User'}</Text>
              </View>
            </View>
          </View>

          {/* Action Buttons */}
          {!isCreator && !isAccepted && (
            <>
              <Text style={styles.interestedTitle}>Interested?</Text>
              <TouchableOpacity 
                style={[styles.acceptButton, accepting && styles.acceptButtonDisabled]} 
                onPress={handleAcceptTask}
                disabled={accepting}
              >
                {accepting ? (
                  <ActivityIndicator color="white" />
                ) : (
                  <Text style={styles.acceptButtonText}>Accept Task</Text>
                )}
              </TouchableOpacity>
            </>
          )}

          {!isCreator && isAccepted && task.status === 'in_progress' && (
            <TouchableOpacity 
              style={styles.acceptButton} 
              onPress={handleCompleteTask}
            >
              <Text style={styles.acceptButtonText}>Mark as Completed</Text>
            </TouchableOpacity>
          )}

          {task.status === 'completed' && (
            <View style={styles.completedBadge}>
              <Text style={styles.completedText}>✓ Task Completed</Text>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAFA',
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
  content: {
    padding: 20,
  },
  taskHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 24,
  },
  taskIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: '#F3E8FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  taskHeaderInfo: {
    flex: 1,
  },
  taskTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 6,
    fontFamily: 'Inter_700Bold',
  },
  taskMeta: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
  },
  taskDepartment: {
    color: '#D97706',
  },
  taskPriorityText: {
    color: '#9CA3AF',
  },
  description: {
    fontSize: 16,
    color: '#4B5563',
    lineHeight: 24,
    marginBottom: 32,
    fontFamily: 'Inter_400Regular',
  },
  postedBySection: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 14,
    color: '#9CA3AF',
    marginBottom: 12,
    fontFamily: 'Inter_500Medium',
  },
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  userPlaceholder: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#5B4FED',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  userPlaceholderText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    fontFamily: 'Inter_700Bold',
  },
  userImage: {
    width: 56,
    height: 56,
    borderRadius: 28,
    marginRight: 16,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
    fontFamily: 'Inter_600SemiBold',
  },
  userRole: {
    fontSize: 14,
    color: '#9CA3AF',
    fontFamily: 'Inter_400Regular',
  },
  interestedTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 16,
    fontFamily: 'Inter_600SemiBold',
  },
  acceptButton: {
    backgroundColor: '#5B4FED',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 12,
  },
  acceptButtonDisabled: {
    backgroundColor: '#9CA3AF',
  },
  acceptButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'Inter_600SemiBold',
  },
  completedBadge: {
    backgroundColor: '#D1FAE5',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 12,
  },
  completedText: {
    color: '#059669',
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'Inter_600SemiBold',
  },
  messageButton: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#5B4FED',
    marginBottom: 20,
  },
  messageButtonText: {
    color: '#5B4FED',
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'Inter_600SemiBold',
  },
});
