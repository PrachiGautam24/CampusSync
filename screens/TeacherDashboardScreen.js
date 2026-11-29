import { View, Text, TouchableOpacity, StyleSheet, ScrollView, ActivityIndicator, RefreshControl, Alert } from 'react-native';
import { useState, useEffect } from 'react';
import Svg, { Path, Rect, Circle } from 'react-native-svg';
import { bookingAPI, taskAPI, notificationAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

export default function TeacherDashboardScreen({ route, navigation }) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState({
    todayClasses: 0,
    activeTasks: 0,
    unreadNotifications: 0
  });
  const [recentTask, setRecentTask] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      // Fetch multiple data sources in parallel
      const [bookingsRes, tasksRes, notificationsRes] = await Promise.all([
        bookingAPI.getUpcoming().catch(() => ({ success: true, data: [] })),
        taskAPI.getMyTasks().catch(() => ({ success: true, data: { createdTasks: [] } })),
        notificationAPI.getUnreadCount().catch(() => ({ success: true, count: 0 }))
      ]);

      // Calculate stats
      const todayBookings = bookingsRes.data?.filter(booking => {
        const bookingDate = new Date(booking.date);
        const today = new Date();
        return bookingDate.toDateString() === today.toDateString();
      }) || [];

      const activeTasks = tasksRes.data?.createdTasks?.filter(task => 
        task.status === 'open' || task.status === 'in_progress'
      ) || [];

      setStats({
        todayClasses: todayBookings.length,
        activeTasks: activeTasks.length,
        unreadNotifications: notificationsRes.count || 0
      });

      // Set the most recent task
      if (tasksRes.data?.createdTasks && tasksRes.data.createdTasks.length > 0) {
        setRecentTask(tasksRes.data.createdTasks[0]);
      }

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      Alert.alert('Error', 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchDashboardData();
    setRefreshing(false);
  };

  const formatTaskTime = (dateStr) => {
    const date = new Date(dateStr);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Due Today';
    } else if (date.toDateString() === tomorrow.toDateString()) {
      return 'Due Tomorrow';
    } else if (date < today) {
      return 'Overdue';
    } else {
      return `Due ${date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return '#EF4444';
      case 'medium': return '#F59E0B';
      case 'low': return '#10B981';
      default: return '#9CA3AF';
    }
  };

  const quickActions = [
    { id: 1, name: 'Find Rooms', icon: 'rooms', color: '#E8E5FF', screen: 'RoomFinder' },
    { id: 2, name: 'Events', icon: 'events', color: '#E8E5FF', screen: 'ActivityLookup' },
    { id: 3, name: 'Help Hub', icon: 'help', color: '#E5F5F8', screen: 'HelpHub' },
    { id: 4, name: 'Lost &\nFound', icon: 'lost', color: '#FFE8E8', screen: 'LostAndFound' },
  ];

  const renderIcon = (iconType) => {
    switch (iconType) {
      case 'rooms':
        return (
          <Svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <Path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="#5B4FED" strokeWidth="2" fill="none"/>
            <Path d="M2 17L12 22L22 17" stroke="#5B4FED" strokeWidth="2" fill="none"/>
            <Path d="M2 12L12 17L22 12" stroke="#5B4FED" strokeWidth="2" fill="none"/>
          </Svg>
        );
      case 'events':
        return (
          <Svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <Rect x="3" y="4" width="18" height="18" rx="2" stroke="#5B4FED" strokeWidth="2" fill="none"/>
            <Path d="M3 10H21" stroke="#5B4FED" strokeWidth="2"/>
            <Path d="M8 2V6" stroke="#5B4FED" strokeWidth="2" strokeLinecap="round"/>
            <Path d="M16 2V6" stroke="#5B4FED" strokeWidth="2" strokeLinecap="round"/>
          </Svg>
        );
      case 'help':
        return (
          <Svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <Circle cx="12" cy="12" r="9" stroke="#5BBFCD" strokeWidth="2" fill="none"/>
            <Path d="M12 17V17.01" stroke="#5BBFCD" strokeWidth="2" strokeLinecap="round"/>
            <Path d="M12 13.5C12 13.5 14 12 14 10C14 8.89543 13.1046 8 12 8C10.8954 8 10 8.89543 10 10" stroke="#5BBFCD" strokeWidth="2" strokeLinecap="round"/>
          </Svg>
        );
      case 'lost':
        return (
          <Svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <Path d="M21 10C21 17 12 23 12 23C12 23 3 17 3 10C3 5.02944 7.02944 1 12 1C16.9706 1 21 5.02944 21 10Z" stroke="#EF4444" strokeWidth="2" fill="none"/>
            <Circle cx="12" cy="10" r="3" stroke="#EF4444" strokeWidth="2" fill="none"/>
          </Svg>
        );
      default:
        return null;
    }
  };

  return (
    <View style={styles.container}>
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#5B4FED" />
          <Text style={styles.loadingText}>Loading dashboard...</Text>
        </View>
      ) : (
        <ScrollView 
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#5B4FED']} />
          }
        >
          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.greeting}>Good Morning, {user?.name || 'Teacher'}</Text>
              <Text style={styles.subGreeting}>Welcome back</Text>
            </View>
            <View style={styles.headerRight}>
              <TouchableOpacity 
                style={styles.notificationButton}
                onPress={() => navigation.navigate('Notifications')}
              >
                <Svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <Path d="M18 8C18 6.4087 17.3679 4.88258 16.2426 3.75736C15.1174 2.63214 13.5913 2 12 2C10.4087 2 8.88258 2.63214 7.75736 3.75736C6.63214 4.88258 6 6.4087 6 8C6 15 3 17 3 17H21C21 17 18 15 18 8Z" stroke="#5B4FED" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
                  <Path d="M13.73 21C13.5542 21.3031 13.3019 21.5547 12.9982 21.7295C12.6946 21.9044 12.3504 21.9965 12 21.9965C11.6496 21.9965 11.3054 21.9044 11.0018 21.7295C10.6982 21.5547 10.4458 21.3031 10.27 21" stroke="#5B4FED" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </Svg>
                {stats.unreadNotifications > 0 && (
                  <View style={styles.notificationBadge}>
                    <Text style={styles.notificationBadgeText}>
                      {stats.unreadNotifications > 9 ? '9+' : stats.unreadNotifications}
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.profilePicture}
                onPress={() => navigation.navigate('Profile')}
              >
                <Text style={styles.profileInitial}>
                  {user?.name?.charAt(0).toUpperCase() || 'T'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Today's Classes Card */}
          <View style={styles.classesCard}>
            <View style={styles.classesIconContainer}>
              <Svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                <Rect x="4" y="6" width="20" height="18" rx="2" stroke="white" strokeWidth="2" fill="none"/>
                <Path d="M4 12H24" stroke="white" strokeWidth="2"/>
                <Path d="M10 4V8" stroke="white" strokeWidth="2" strokeLinecap="round"/>
                <Path d="M18 4V8" stroke="white" strokeWidth="2" strokeLinecap="round"/>
              </Svg>
            </View>
            <View style={styles.classesInfo}>
              <Text style={styles.classesTitle}>Today's Classes</Text>
              <Text style={styles.classesCount}>
                {stats.todayClasses} {stats.todayClasses === 1 ? 'class' : 'classes'}
              </Text>
            </View>
            <TouchableOpacity 
              style={styles.viewTimetableButton}
              onPress={() => navigation.navigate('RoomFinder')}
            >
              <Text style={styles.viewTimetableText}>View →</Text>
            </TouchableOpacity>
          </View>

        {/* Quick Actions */}
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.quickActionsGrid}>
          {quickActions.map((action) => (
            <TouchableOpacity 
              key={action.id} 
              style={styles.quickActionCard}
              onPress={() => action.screen && navigation.navigate(action.screen)}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: action.color }]}>
                {renderIcon(action.icon)}
              </View>
              <Text style={styles.quickActionText}>{action.name}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Recent Tasks */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Tasks ({stats.activeTasks} active)</Text>
          <TouchableOpacity onPress={() => navigation.navigate('MyTasks')}>
            <Text style={styles.viewAllText}>View All</Text>
          </TouchableOpacity>
        </View>

        {recentTask ? (
          <TouchableOpacity 
            style={styles.taskCard}
            onPress={() => navigation.navigate('TaskDetails', { taskId: recentTask._id })}
          >
            <View style={styles.taskImagePlaceholder}>
              <Text style={styles.taskInitial}>
                {recentTask.createdBy?.name?.charAt(0).toUpperCase() || 'U'}
              </Text>
            </View>
            <View style={styles.taskInfo}>
              <Text style={styles.taskTitle}>{recentTask.title}</Text>
              <Text style={styles.taskDepartment}>
                {recentTask.department} · <Text style={{ color: getPriorityColor(recentTask.priority) }}>
                  {recentTask.priority?.charAt(0).toUpperCase() + recentTask.priority?.slice(1)} Priority
                </Text>
              </Text>
              <Text style={styles.taskTime}>{formatTaskTime(recentTask.dueDate)}</Text>
            </View>
            <Text style={styles.taskArrow}>›</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>No active tasks</Text>
            <TouchableOpacity onPress={() => navigation.navigate('CreateTask')}>
              <Text style={styles.browseText}>Create a task →</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
      )}

      {/* Bottom Navigation */}
      <View style={styles.bottomNav}>
        <TouchableOpacity style={styles.navItem}>
          <Svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <Path d="M3 9L12 2L21 9V20C21 20.5304 20.7893 21.0391 20.4142 21.4142C20.0391 21.7893 19.5304 22 19 22H5C4.46957 22 3.96086 21.7893 3.58579 21.4142C3.21071 21.0391 3 20.5304 3 20V9Z" stroke="#5B4FED" strokeWidth="2" fill="none"/>
          </Svg>
          <Text style={[styles.navText, styles.navTextActive]}>Home</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.navItem}
          onPress={() => navigation.navigate('RoomFinder')}
        >
          <Svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <Path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="#9CA3AF" strokeWidth="2" fill="none"/>
            <Path d="M2 17L12 22L22 17" stroke="#9CA3AF" strokeWidth="2" fill="none"/>
            <Path d="M2 12L12 17L22 12" stroke="#9CA3AF" strokeWidth="2" fill="none"/>
          </Svg>
          <Text style={styles.navText}>Rooms</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.navItem}
          onPress={() => navigation.navigate('ActivityLookup')}
        >
          <Svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <Rect x="3" y="3" width="7" height="7" rx="1" stroke="#9CA3AF" strokeWidth="2" fill="none"/>
            <Rect x="14" y="3" width="7" height="7" rx="1" stroke="#9CA3AF" strokeWidth="2" fill="none"/>
            <Rect x="3" y="14" width="7" height="7" rx="1" stroke="#9CA3AF" strokeWidth="2" fill="none"/>
            <Rect x="14" y="14" width="7" height="7" rx="1" stroke="#9CA3AF" strokeWidth="2" fill="none"/>
          </Svg>
          <Text style={styles.navText}>Activities</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.navItem}
          onPress={() => navigation.navigate('Profile')}
        >
          <Svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <Circle cx="12" cy="8" r="4" stroke="#9CA3AF" strokeWidth="2" fill="none"/>
            <Path d="M4 20C4 16.6863 6.68629 14 10 14H14C17.3137 14 20 16.6863 20 20" stroke="#9CA3AF" strokeWidth="2"/>
          </Svg>
          <Text style={styles.navText}>Profile</Text>
        </TouchableOpacity>
      </View>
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
    backgroundColor: '#FAFAFA',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#9CA3AF',
    fontFamily: 'Inter_400Regular',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 20,
  },
  greeting: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1F2937',
    fontFamily: 'Inter_700Bold',
  },
  subGreeting: {
    fontSize: 14,
    color: '#9CA3AF',
    marginTop: 4,
    fontFamily: 'Inter_400Regular',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  notificationButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  notificationBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#EF4444',
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  notificationBadgeText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: 'white',
    fontFamily: 'Inter_700Bold',
  },
  profilePicture: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#5B4FED',
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileInitial: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
    fontFamily: 'Inter_700Bold',
  },
  classesCard: {
    backgroundColor: '#93C5FD',
    borderRadius: 16,
    padding: 20,
    marginHorizontal: 20,
    marginBottom: 24,
    flexDirection: 'row',
    alignItems: 'center',
  },
  classesIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  classesInfo: {
    flex: 1,
  },
  classesTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: 'white',
    fontFamily: 'Inter_600SemiBold',
  },
  classesCount: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 2,
    fontFamily: 'Inter_400Regular',
  },
  viewTimetableButton: {
    paddingVertical: 8,
  },
  viewTimetableText: {
    fontSize: 13,
    color: 'white',
    fontFamily: 'Inter_500Medium',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1F2937',
    paddingHorizontal: 20,
    marginBottom: 16,
    fontFamily: 'Inter_600SemiBold',
  },
  quickActionsGrid: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 32,
    gap: 12,
  },
  quickActionCard: {
    flex: 1,
    alignItems: 'center',
  },
  quickActionIcon: {
    width: 64,
    height: 64,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  quickActionText: {
    fontSize: 12,
    color: '#4B5563',
    textAlign: 'center',
    fontFamily: 'Inter_500Medium',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  viewAllText: {
    fontSize: 14,
    color: '#5B4FED',
    fontFamily: 'Inter_600SemiBold',
  },
  taskCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 20,
    marginBottom: 24,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  taskImagePlaceholder: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#E8E5FF',
    marginRight: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  taskInitial: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#5B4FED',
    fontFamily: 'Inter_700Bold',
  },
  taskInfo: {
    flex: 1,
  },
  taskTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
    fontFamily: 'Inter_600SemiBold',
  },
  taskDepartment: {
    fontSize: 13,
    color: '#9CA3AF',
    marginBottom: 2,
    fontFamily: 'Inter_400Regular',
  },
  taskTime: {
    fontSize: 13,
    color: '#9CA3AF',
    fontFamily: 'Inter_400Regular',
  },
  taskArrow: {
    fontSize: 24,
    color: '#D1D5DB',
  },
  emptyCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 24,
    marginHorizontal: 20,
    marginBottom: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  emptyText: {
    fontSize: 14,
    color: '#9CA3AF',
    marginBottom: 8,
    fontFamily: 'Inter_400Regular',
  },
  browseText: {
    fontSize: 14,
    color: '#5B4FED',
    fontFamily: 'Inter_600SemiBold',
  },
  bottomNav: {
    flexDirection: 'row',
    backgroundColor: 'white',
    paddingVertical: 12,
    paddingBottom: 20,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
  },
  navText: {
    fontSize: 11,
    color: '#9CA3AF',
    marginTop: 4,
    fontFamily: 'Inter_500Medium',
  },
  navTextActive: {
    color: '#5B4FED',
    fontFamily: 'Inter_600SemiBold',
  },
});
