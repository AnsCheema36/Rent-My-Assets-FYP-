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

// Collapsible section component for better organization
const CollapsibleSection = ({ title, content, isDark }) => {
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
          <Text className="text-base" style={{ color: isDark ? colors.textSecondary : colors.textSecondary }}>
            {content}
          </Text>
        </View>
      )}
    </View>
  );
};

const Terms = () => {
  const { isDark } = useTheme();
  const router = useRouter();
  const colors = isDark ? CustomColors.dark : CustomColors.light;

  const sendEmail = () => {
    Linking.openURL('mailto:abdullahsarwar2002@gmail.com');
  };

  const callSupport = () => {
    Linking.openURL('tel:03143004436');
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
            Terms & Conditions
          </Text>
        </View>
        
        <View className="w-10"></View>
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
          <View className="h-24 w-24 mb-4 items-center justify-center rounded-full" 
            style={{ backgroundColor: isDark ? colors.primaryLight : colors.primaryLight }}>
            <Ionicons name="document-text" size={48} color={colors.primary} />
          </View>
          <Text className="text-2xl font-bold text-center" style={{ color: colors.text }}>
            Terms and Conditions
          </Text>
          <Text className="text-sm text-center mt-2" style={{ color: colors.textSecondary }}>
            Please read these terms carefully before using our services
          </Text>
          <Text className="text-xs text-center mt-4" style={{ color: colors.textSecondary }}>
            Last Updated: May 15, 2025, 11:34 PM PKT
          </Text>
        </View>

        {/* Terms and Conditions sections */}
        <CollapsibleSection 
          title="1. Acceptance of Terms" 
          content="By accessing or using our services, you agree to be bound by these Terms and Conditions. If you do not agree, please do not use our services. These terms constitute a legally binding agreement between you and our company regarding your use of our platform and services."
          isDark={isDark}
        />

        <CollapsibleSection 
          title="2. Eligibility" 
          content="You must be at least 18 years old to use our services. By using our services, you confirm that you meet this requirement and reside in Pakistan or are accessing from a compatible region. We reserve the right to request verification of your age and identity at any time."
          isDark={isDark}
        />

        <CollapsibleSection 
          title="3. User Conduct" 
          content={`You agree not to use our services for any unlawful purpose under Pakistani law.\n\n• You will not attempt to harm or disrupt our services or compromise the security of our platform.\n\n• You are responsible for maintaining the confidentiality of your account information.\n\n• You agree not to share your account credentials with any third party.\n\n• You will not engage in any activity that could damage, disable, or impair our services.`}
          isDark={isDark}
        />

        <CollapsibleSection 
          title="4. Intellectual Property" 
          content="All content and trademarks are owned by us or our licensors. Reproduction or distribution without permission is prohibited. This includes but is not limited to text, graphics, logos, icons, images, audio clips, digital downloads, and software. Any use of our intellectual property for commercial purposes without our express written consent is strictly prohibited."
          isDark={isDark}
        />

        <CollapsibleSection 
          title="5. Termination" 
          content="We may terminate your access for violations, with notice where feasible, respecting local regulations. We reserve the right to suspend or terminate your account and access to our services at our sole discretion, without prior notice, if we believe that your conduct violates our terms or poses a risk to our services or other users."
          isDark={isDark}
        />

        <CollapsibleSection 
          title="6. Limitation of Liability" 
          content="We are not liable for indirect damages, subject to Pakistani legal limits. To the maximum extent permitted by applicable law, we shall not be liable for any indirect, incidental, special, consequential, or punitive damages, including loss of profits, data, or goodwill, arising out of or in connection with your use of our services."
          isDark={isDark}
        />

        <CollapsibleSection 
          title="7. Changes to Terms" 
          content="Updates will be posted here, with notifications sent via email or SMS (common in Pakistan). We reserve the right to modify these terms at any time. We will provide reasonable notice of any significant changes. Your continued use of our services after such modifications constitutes your acceptance of the updated terms."
          isDark={isDark}
        />

        <CollapsibleSection 
          title="8. Governing Law" 
          content="These Terms are governed by the laws of Pakistan, with disputes resolved in accordance with local jurisdiction. Any legal suits, actions, or proceedings arising out of these Terms or your use of our services shall be instituted exclusively in the courts of Pakistan, and you consent to the personal jurisdiction of such courts."
          isDark={isDark}
        />

        <CollapsibleSection 
          title="9. Privacy Policy" 
          content="Your privacy is important to us. Our Privacy Policy, which is incorporated into these Terms by reference, explains how we collect, use, and protect your personal information. By using our services, you consent to the collection and use of information as described in our Privacy Policy."
          isDark={isDark}
        />

        <CollapsibleSection 
          title="10. User Content" 
          content="By submitting content to our platform, you grant us a non-exclusive, royalty-free, worldwide license to use, reproduce, modify, and distribute your content in connection with our services. You represent and warrant that you own or have the necessary rights to the content you submit and that it does not violate any third-party rights."
          isDark={isDark}
        />

        {/* Contact Section */}
        <View className="p-5 mt-2 mb-6 rounded-xl" style={{ backgroundColor: colors.card }}>
          <Text className="text-lg font-semibold mb-3" style={{ color: colors.text }}>
            Contact Us
          </Text>
          
          <View className="space-y-4">
            <TouchableOpacity 
              className="flex-row items-center" 
              onPress={sendEmail}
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
                  03143004436
                </Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>

        {/* Legal Notice */}
        <View className="p-4 rounded-xl mb-6" 
          style={{ backgroundColor: isDark ? 'rgba(59,130,246,0.2)' : 'rgba(59,130,246,0.1)' }}>
          <Text className="font-semibold" style={{ color: isDark ? '#93c5fd' : '#3b82f6' }}>
            Legal Notice
          </Text>
          <Text className="text-sm mt-2" style={{ color: isDark ? '#93c5fd' : '#3b82f6' }}>
            These terms constitute the entire agreement between you and our company. If any provision is found to be unenforceable, the remaining provisions will continue to be valid and enforceable.
          </Text>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
};

export default Terms;