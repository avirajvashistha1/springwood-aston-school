import React from 'react';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { Text } from 'react-native';
import { useAuthStore } from '../store/authStore';
import DrawerContent from './DrawerContent';
import { Colors, FontSize } from '../constants/colors';

// Screens
import HomeScreen from '../screens/home/HomeScreen';
import NewsListScreen from '../screens/news/NewsListScreen';
import NewsDetailScreen from '../screens/news/NewsDetailScreen';
import EventsScreen from '../screens/events/EventsScreen';
import ClassesScreen from '../screens/classes/ClassesScreen';
import TimetableScreen from '../screens/classes/TimetableScreen';
import HomeworkScreen from '../screens/homework/HomeworkScreen';
import HomeworkDetailScreen from '../screens/homework/HomeworkDetailScreen';
import ResultsScreen from '../screens/results/ResultsScreen';
import AttendanceScreen from '../screens/attendance/AttendanceScreen';
import GalleryScreen from '../screens/gallery/GalleryScreen';
import AlbumScreen from '../screens/gallery/AlbumScreen';
import StaffScreen from '../screens/staff/StaffScreen';
import PaymentsScreen from '../screens/payments/PaymentsScreen';
import NotificationsScreen from '../screens/notifications/NotificationsScreen';
import ContactScreen from '../screens/contact/ContactScreen';
import ParentZoneScreen from '../screens/parentzone/ParentZoneScreen';
import ProfileScreen from '../screens/auth/ProfileScreen';

const Drawer = createDrawerNavigator();
const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

const ICONS = {
  Home: '🏠',
  Classes: '📚',
  Timetable: '📅',
  Homework: '✏️',
  Results: '📊',
  Attendance: '✔️',
  Fees: '💳',
  Children: '👨‍👩‍👧',
  Staff: '👥',
  Notifications: '🔔',
  Profile: '👤',
};

function tabIcon(name) {
  return ({ focused }) => (
    <Text style={{ fontSize: 20, opacity: focused ? 1 : 0.5 }}>{ICONS[name] || '•'}</Text>
  );
}

function StudentTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textMuted,
        tabBarStyle: { borderTopColor: Colors.border },
      }}>
      <Tab.Screen name="Home" component={HomeScreen} options={{ tabBarIcon: tabIcon('Home') }} />
      <Tab.Screen name="Classes" component={ClassesScreen} options={{ tabBarIcon: tabIcon('Classes') }} />
      <Tab.Screen name="Homework" component={HomeworkScreen} options={{ tabBarIcon: tabIcon('Homework') }} />
      <Tab.Screen name="Results" component={ResultsScreen} options={{ tabBarIcon: tabIcon('Results') }} />
      <Tab.Screen name="Attendance" component={AttendanceScreen} options={{ tabBarIcon: tabIcon('Attendance') }} />
    </Tab.Navigator>
  );
}

function ParentTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textMuted,
      }}>
      <Tab.Screen name="Home" component={HomeScreen} options={{ tabBarIcon: tabIcon('Home') }} />
      <Tab.Screen name="Children" component={ParentZoneScreen} options={{ tabBarIcon: tabIcon('Children') }} />
      <Tab.Screen name="Homework" component={HomeworkScreen} options={{ tabBarIcon: tabIcon('Homework') }} />
      <Tab.Screen name="Results" component={ResultsScreen} options={{ tabBarIcon: tabIcon('Results') }} />
      <Tab.Screen name="Fees" component={PaymentsScreen} options={{ tabBarIcon: tabIcon('Fees') }} />
    </Tab.Navigator>
  );
}

function TeacherTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textMuted,
      }}>
      <Tab.Screen name="Home" component={HomeScreen} options={{ tabBarIcon: tabIcon('Home') }} />
      <Tab.Screen name="Classes" component={ClassesScreen} options={{ tabBarIcon: tabIcon('Classes') }} />
      <Tab.Screen name="Timetable" component={TimetableScreen} options={{ tabBarIcon: tabIcon('Timetable') }} />
      <Tab.Screen name="Homework" component={HomeworkScreen} options={{ tabBarIcon: tabIcon('Homework') }} />
      <Tab.Screen name="Attendance" component={AttendanceScreen} options={{ tabBarIcon: tabIcon('Attendance') }} />
    </Tab.Navigator>
  );
}

function AdminTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textMuted,
      }}>
      <Tab.Screen name="Home" component={HomeScreen} options={{ tabBarIcon: tabIcon('Home') }} />
      <Tab.Screen name="Staff" component={StaffScreen} options={{ tabBarIcon: tabIcon('Staff') }} />
      <Tab.Screen name="Notifications" component={NotificationsScreen} options={{ tabBarIcon: tabIcon('Notifications') }} />
    </Tab.Navigator>
  );
}

function NewsStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="NewsList" component={NewsListScreen} options={{ title: 'News' }} />
      <Stack.Screen name="NewsDetail" component={NewsDetailScreen} options={{ title: 'Article' }} />
    </Stack.Navigator>
  );
}

function GalleryStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="GalleryList" component={GalleryScreen} options={{ title: 'Gallery' }} />
      <Stack.Screen name="Album" component={AlbumScreen} options={{ title: 'Album' }} />
    </Stack.Navigator>
  );
}

function HomeworkStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="HomeworkList" component={HomeworkScreen} options={{ title: 'Homework' }} />
      <Stack.Screen name="HomeworkDetail" component={HomeworkDetailScreen} options={{ title: 'Homework Detail' }} />
    </Stack.Navigator>
  );
}

export default function AppNavigator() {
  const { user } = useAuthStore();
  const role = user?.role || 'student';

  const MainTabs =
    role === 'parent' ? ParentTabs :
    role === 'teacher' ? TeacherTabs :
    role === 'admin' ? AdminTabs :
    StudentTabs;

  return (
    <Drawer.Navigator
      drawerContent={(props) => <DrawerContent {...props} />}
      screenOptions={{
        headerStyle: { backgroundColor: Colors.primary },
        headerTintColor: Colors.white,
        headerTitleStyle: { fontWeight: '700', fontSize: FontSize.lg },
        drawerActiveTintColor: Colors.primary,
        drawerInactiveTintColor: Colors.textSecondary,
      }}>
      <Drawer.Screen
        name="MainTabs"
        component={MainTabs}
        options={{ title: 'Springwood Academy', drawerLabel: '🏠  Home' }}
      />
      <Drawer.Screen name="News" component={NewsStack} options={{ drawerLabel: '📰  News', headerShown: false }} />
      <Drawer.Screen name="Events" component={EventsScreen} options={{ drawerLabel: '📅  Events' }} />
      <Drawer.Screen name="Gallery" component={GalleryStack} options={{ drawerLabel: '🖼️  Gallery', headerShown: false }} />
      <Drawer.Screen name="Staff" component={StaffScreen} options={{ drawerLabel: '👥  Our Staff' }} />
      <Drawer.Screen name="Contact" component={ContactScreen} options={{ drawerLabel: '📩  Contact Us' }} />
      <Drawer.Screen name="Profile" component={ProfileScreen} options={{ drawerLabel: '👤  My Profile' }} />
    </Drawer.Navigator>
  );
}
