import { Tabs } from 'expo-router';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../constants/theme';

function TabIcon({ icon, label, focused }: { icon: keyof typeof Ionicons.glyphMap; label: string; focused: boolean }) {
    return (
        <View style={styles.tab}>
            <Ionicons name={icon} size={22} color={focused ? '#000' : COLORS.textMuted} />
            <Text style={[styles.label, { color: focused ? '#000' : COLORS.textMuted }]}>
                {label}
            </Text>
        </View>
    );
}

export default function TabLayout() {
    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                tabBarStyle: {
                    backgroundColor: '#fff',
                    borderTopColor: COLORS.border,
                    borderTopWidth: 1,
                    height: 60,
                    paddingTop: 8,
                    paddingBottom: 8,
                },
                tabBarShowLabel: false,
            }}
        >
            <Tabs.Screen
                name="home/index"
                options={{ tabBarIcon: ({ focused }) => <TabIcon icon={focused ? "map" : "map-outline"} label="Map" focused={focused} /> }}
            />
            <Tabs.Screen
                name="trips/index"
                options={{ tabBarIcon: ({ focused }) => <TabIcon icon={focused ? "ticket" : "ticket-outline"} label="Trips" focused={focused} /> }}
            />
            <Tabs.Screen
                name="profile/index"
                options={{ tabBarIcon: ({ focused }) => <TabIcon icon={focused ? "person" : "person-outline"} label="Profile" focused={focused} /> }}
            />
        </Tabs>
    );
}

const styles = StyleSheet.create({
    tab: { alignItems: 'center', gap: 4 },
    label: { fontSize: 10, fontWeight: '600' },
});
