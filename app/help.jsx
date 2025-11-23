import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/context/theme-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

// Custom colors to match Rent My Assets app
const CustomColors = {
  // Light mode
  light: {
    primary: '#4ade80', // Main green for buttons and highlights
    primaryDark: '#22c55e', // Darker shade of primary
    primaryLight: '#dcfce7', // Lighter shade for backgrounds
    text: '#1f2937', // Main text color
    textSecondary: '#4b5563', // Secondary text color
    background: '#f9fafb', // Main background
    card: '#ffffff', // Card background
    border: '#e5e7eb', // Border color
  },
  // Dark mode
  dark: {
    primary: '#4ade80', // Bright green for buttons and highlights
    primaryDark: '#22c55e', // Darker shade
    primaryLight: '#065f46', // Dark green background
    text: '#ffffff', // White text for dark mode
    textSecondary: '#a1a1aa', // Light gray for secondary text
    background: '#000000', // Pure black background
    card: '#171717', // Very dark gray for cards
    border: '#262626', // Slightly lighter border color
    cardSection: '#111111', // Dark background for expanded sections
  }
};

const CollapsibleSection = ({ title, children, isDark }) => {
  const [expanded, setExpanded] = useState(false);
  const colors = isDark ? CustomColors.dark : CustomColors.light;
  
  return (
    <View className="mb-4 border rounded-xl overflow-hidden" style={{ 
      borderColor: colors.border
    }}>
      <TouchableOpacity 
        className="flex-row items-center justify-between p-4"
        onPress={() => setExpanded(!expanded)}
        style={{ backgroundColor: colors.card }}
      >
        <Text className="text-lg font-semibold" style={{ color: colors.text }}>
          {title}
        </Text>
        <Ionicons 
          name={expanded ? "chevron-up" : "chevron-down"} 
          size={20} 
          color={colors.primary} 
        />
      </TouchableOpacity>
      
      {expanded && (
        <View className="p-4" style={{ backgroundColor: isDark ? colors.cardSection : colors.background }}>
          {children}
        </View>
      )}
    </View>
  );
};

const Help = () => {
  const { isDark } = useTheme();
  const router = useRouter();
  const colors = isDark ? CustomColors.dark : CustomColors.light;

  const callSupport = () => {
    Linking.openURL('tel:03143004436');
  };

  const sendEmail = (email) => {
    Linking.openURL(`mailto:${email}`);
  };

  return (
    <SafeAreaView
      className="flex-1"
      style={{ backgroundColor: colors.background }}
    >
      {/* Header */}
      <View 
        className="py-4 px-4 flex-row items-center justify-between"
        style={{ 
          backgroundColor: colors.card,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 3,
          elevation: 3
        }}
      >
        <TouchableOpacity onPress={() => router.back()} className="p-2">
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        
        <View style={{ flex: 1, alignItems: "center" }}>
          <Text className="text-xl font-bold" style={{ color: colors.text }}>
            Help Center
          </Text>
        </View>
        
      </View>

      <ScrollView
        contentContainerStyle={{ padding: 16 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Section */}
        <View className="p-6 rounded-xl mb-6 items-center"
          style={{ 
            backgroundColor: colors.card,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: isDark ? 0.4 : 0.1,
            shadowRadius: 2,
            elevation: 2
          }}
        >
          <View className="h-32 w-32 mb-4 items-center justify-center rounded-full" 
            style={{ backgroundColor: isDark ? colors.primaryLight : colors.primaryLight }}>
            <Ionicons name="help-buoy" size={64} color={colors.primary} />
          </View>
          <Text className="text-2xl font-bold text-center" style={{ color: colors.text }}>
            How Can We Help You?
          </Text>
          <Text className="text-sm text-center mt-2" style={{ color: colors.textSecondary }}>
            Find answers to common questions or contact our support team
          </Text>
          <Text className="text-xs text-center mt-4" style={{ color: colors.textSecondary }}>
            Last Updated: May 15, 2025, 11:37 PM PKT
          </Text>
        </View>
        
        {/* Quick Actions */}
        <View className="flex-row justify-between mb-6">
          <TouchableOpacity 
            onPress={callSupport}
            className="flex-1 p-4 rounded-xl mr-2 items-center"
            style={{ backgroundColor: colors.primary }}
          >
            <Ionicons name="call" size={24} color="white" />
            <Text className="mt-2 font-medium text-white">Call Support</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            onPress={() => sendEmail('abdullahsarwar2002@gmail.com')}
            className="flex-1 p-4 rounded-xl ml-2 items-center"
            style={{ backgroundColor: colors.primary }}
          >
            <Ionicons name="mail" size={24} color="white" />
            <Text className="mt-2 font-medium text-white">Email Us</Text>
          </TouchableOpacity>
        </View>

        {/* Collapsible Sections */}
        <CollapsibleSection title="1. Getting Started" isDark={isDark}>
          <View className="space-y-3">
            <View className="flex-row">
              <View className="w-8 h-8 rounded-full items-center justify-center mr-3" 
                style={{ backgroundColor: colors.primary }}>
                <Text className="text-white">1</Text>
              </View>
              <View className="flex-1">
                <Text className="font-medium" style={{ color: colors.text }}>Sign Up/Login</Text>
                <Text className="text-sm mt-1" style={{ color: colors.textSecondary }}>
                  Visit the app and tap "Sign Up" or "Login" to create an account or access an existing one.
                </Text>
              </View>
            </View>
            
            <View className="flex-row">
              <View className="w-8 h-8 rounded-full items-center justify-center mr-3" 
                style={{ backgroundColor: colors.primary }}>
                <Text className="text-white">2</Text>
              </View>
              <View className="flex-1">
                <Text className="font-medium" style={{ color: colors.text }}>Account Verification</Text>
                <Text className="text-sm mt-1" style={{ color: colors.textSecondary }}>
                  Check your email or SMS for a verification link. Be sure to check your spam folder if you don't see it.
                </Text>
              </View>
            </View>
            
            <View className="flex-row">
              <View className="w-8 h-8 rounded-full items-center justify-center mr-3" 
                style={{ backgroundColor: colors.primary }}>
                <Text className="text-white">3</Text>
              </View>
              <View className="flex-1">
                <Text className="font-medium" style={{ color: colors.text }}>Complete Your Profile</Text>
                <Text className="text-sm mt-1" style={{ color: colors.textSecondary }}>
                  Add a profile picture and fill in your information to enhance your experience.
                </Text>
              </View>
            </View>
          </View>
        </CollapsibleSection>

        <CollapsibleSection title="2. Common Issues" isDark={isDark}>
          <View className="space-y-4">
            <View>
              <Text className="font-medium" style={{ color: colors.text }}>Forgot Password</Text>
              <Text className="text-sm mt-1" style={{ color: colors.textSecondary }}>
                Tap "Forgot Password," enter your email or mobile number, and follow the reset instructions.
              </Text>
            </View>
            
            <View>
              <Text className="font-medium" style={{ color: colors.text }}>Trouble Logging In</Text>
              <Text className="text-sm mt-1" style={{ color: colors.textSecondary }}>
                Ensure credentials are correct. Try clearing the app cache or reinstalling if problems persist.
              </Text>
            </View>
            
            <View>
              <Text className="font-medium" style={{ color: colors.text }}>Service Not Working</Text>
              <Text className="text-sm mt-1" style={{ color: colors.textSecondary }}>
                Refresh the app or check our status page for system updates and maintenance.
              </Text>
            </View>
            
            <View>
              <Text className="font-medium" style={{ color: colors.text }}>Payment Issues</Text>
              <Text className="text-sm mt-1" style={{ color: colors.textSecondary }}>
                Ensure your payment method is valid. Contact your bank if transactions are declined.
              </Text>
            </View>
          </View>
        </CollapsibleSection>

        <CollapsibleSection title="3. Contact Support" isDark={isDark}>
          <View className="space-y-4">
            <TouchableOpacity 
              className="flex-row items-center" 
              onPress={() => sendEmail('abdullahsarwar2002@gmail.com')}
            >
              <View className="p-2 rounded-lg mr-3" style={{ backgroundColor: colors.primary }}>
                <Ionicons name="mail" size={20} color="white" />
              </View>
              <View className="flex-1">
                <Text className="font-medium" style={{ color: colors.text }}>Email Support</Text>
                <Text className="text-sm" style={{ color: colors.primary }}>
                abdullahsarwar2002@gmail.com
                </Text>
              </View>
            </TouchableOpacity>
            
            <TouchableOpacity className="flex-row items-center" onPress={callSupport}>
              <View className="p-2 rounded-lg mr-3" style={{ backgroundColor: colors.primary }}>
                <Ionicons name="call" size={20} color="white" />
              </View>
              <View className="flex-1">
                <Text className="font-medium" style={{ color: colors.text }}>Phone Support</Text>
                <Text className="text-sm" style={{ color: colors.primary }}>
                  03143000436
                </Text>
              </View>
            </TouchableOpacity>
            
            <View className="flex-row items-center">
              <View className="p-2 rounded-lg mr-3" style={{ backgroundColor: colors.primary }}>
                <Ionicons name="time" size={20} color="white" />
              </View>
              <View className="flex-1">
                <Text className="font-medium" style={{ color: colors.text }}>Response Time</Text>
                <Text className="text-sm" style={{ color: colors.textSecondary }}>
                  We aim to respond within 24-48 hours
                </Text>
              </View>
            </View>
            
            <View>
              <Text className="text-sm italic mt-2" style={{ color: colors.textSecondary }}>
                For urgent matters, please use our phone support during business hours (9 AM - 6 PM PKT).
              </Text>
            </View>
          </View>
        </CollapsibleSection>

        <CollapsibleSection title="4. Frequently Asked Questions" isDark={isDark}>
          <View className="space-y-4">
            <View>
              <Text className="font-medium" style={{ color: colors.text }}>How do I update my profile?</Text>
              <Text className="text-sm mt-1" style={{ color: colors.textSecondary }}>
                Go to "Settings" and edit under "Profile."
              </Text>
            </View>
            
            <View>
              <Text className="font-medium" style={{ color: colors.text }}>Can I cancel my account?</Text>
              <Text className="text-sm mt-1" style={{ color: colors.textSecondary }}>
                Yes, go to "Settings" > "Account" > "Deactivate Account."
              </Text>
            </View>
            
            <View>
              <Text className="font-medium" style={{ color: colors.text }}>How do I change notification settings?</Text>
              <Text className="text-sm mt-1" style={{ color: colors.textSecondary }}>
                Go to "Settings" > "Notifications" to customize your alert preferences.
              </Text>
            </View>
            
            <View>
              <Text className="font-medium" style={{ color: colors.text }}>Is my data secure?</Text>
              <Text className="text-sm mt-1" style={{ color: colors.textSecondary }}>
                Yes, we use industry-standard encryption to protect your information. See our Privacy Policy for details.
              </Text>
            </View>
          </View>
        </CollapsibleSection>

        <CollapsibleSection title="5. Feedback & Suggestions" isDark={isDark}>
          <View>
            <Text className="text-sm" style={{ color: colors.textSecondary }}>
              We value your feedback! Share suggestions or report bugs by emailing feedback@ourcompany.com or using the feedback form in the app under "Settings" > "Feedback."
            </Text>
            
            <TouchableOpacity 
              className="mt-4 py-3 px-4 rounded-lg"
              style={{ backgroundColor: colors.primary }}
              onPress={() => sendEmail('abdullahsarwar2002@gmail.com')}
            >
              <Text className="text-center font-medium text-white">
                Send Feedback
              </Text>
            </TouchableOpacity>
          </View>
        </CollapsibleSection>

        <CollapsibleSection title="6. Updates & Announcements" isDark={isDark}>
          <View>
            <Text className="text-sm" style={{ color: colors.textSecondary }}>
              Check back here for the latest updates or changes to our services. We regularly improve our app based on your feedback.
            </Text>
            
            <View className="mt-4 p-3 rounded-lg" style={{ backgroundColor: isDark ? colors.card : colors.primaryLight }}>
              <Text className="text-sm font-medium" style={{ color: colors.text }}>
                Latest Update: Enhanced Security Features (May 10, 2025)
              </Text>
              <Text className="text-xs mt-1" style={{ color: colors.textSecondary }}>
                We've added two-factor authentication and improved data encryption for better security.
              </Text>
            </View>
          </View>
        </CollapsibleSection>

        {/* Safety Tips */}
        <View className="p-4 rounded-xl mt-2 mb-6" 
          style={{ backgroundColor: isDark ? 'rgba(220,38,38,0.2)' : 'rgba(220,38,38,0.1)' }}>
          <Text className="font-semibold" style={{ color: isDark ? '#fca5a5' : '#dc2626' }}>
            Safety Tips
          </Text>
          <Text className="text-sm mt-2" style={{ color: isDark ? '#fca5a5' : '#dc2626' }}>
            Never share your password or verification codes with anyone, including our support team. We will never ask for this information.
          </Text>
        </View>
        
      </ScrollView>
    </SafeAreaView>
  );
};

export default Help;