import React, { useState } from 'react';
import { SafeAreaView, View, Text, TextInput, Button, TouchableOpacity, Image, ActivityIndicator } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from './AuthContext';
import { useGlobal } from './GlobalContext';
import { scheduleDailyReminder } from './NotificationService';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from './navigationTypes';

export default function OnboardingScreen() {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const { signup, isLoading } = useAuth();
  const { setCouple } = useGlobal();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [partnerAName, setPartnerAName] = useState('');
  const [partnerBName, setPartnerBName] = useState('');
  const [avatarA, setAvatarA] = useState<string | null>(null);
  const [avatarB, setAvatarB] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function pickImage(setAvatar: (uri: string | null) => void) {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') return;
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.7 });
    const uri = result.assets?.[0]?.uri;
    if (!result.canceled && uri) setAvatar(uri);
  }

  const canContinue = Boolean(email.trim() && password.length >= 12 && partnerAName.trim() && partnerBName.trim());

  const handleSignup = async () => {
    if (!canContinue) return;
    setError('');
    setSubmitting(true);
    try {
      const coupleId = await signup(email.trim(), password, { name: partnerAName.trim(), avatarUrl: avatarA ?? undefined }, { name: partnerBName.trim(), avatarUrl: avatarB ?? undefined });
      setCouple({ partnerA: { name: partnerAName.trim(), avatarUri: avatarA }, partnerB: { name: partnerBName.trim(), avatarUri: avatarB }, coupleId });
      // schedule a daily reminder at 9am local time
      scheduleDailyReminder(9, 0);
      navigation.replace('Main');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Signup failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (isLoading) {
    return <SafeAreaView style={{ flex:1, alignItems:'center', justifyContent:'center' }}><ActivityIndicator size="large"/></SafeAreaView>;
  }

  return (
    <SafeAreaView style={{ flex:1, padding:16, justifyContent:'center' }}>
      <Text style={{ fontSize:28, textAlign:'center', marginBottom:24 }}>Welcome to Twogether™</Text>
      <TextInput placeholder="Email" accessibilityLabel="Email" keyboardType="email-address" autoCapitalize="none" autoComplete="email" value={email} onChangeText={setEmail} style={{ borderWidth:1, borderRadius:8, padding:8, marginBottom:12 }} />
      <TextInput placeholder="Password (12 characters minimum)" accessibilityLabel="Password, 12 characters minimum" secureTextEntry autoComplete="new-password" value={password} onChangeText={setPassword} style={{ borderWidth:1, borderRadius:8, padding:8, marginBottom:24 }} />
      <View style={{ marginBottom:16 }}>
        <Text>Partner A Name</Text>
        <TextInput value={partnerAName} onChangeText={setPartnerAName} style={{ borderWidth:1, borderRadius:8, padding:8, marginTop:8 }} />
        <TouchableOpacity onPress={() => pickImage(setAvatarA)} style={{ marginTop:8, alignItems:'center' }}>
          {avatarA ? <Image source={{ uri:avatarA }} style={{ width:80, height:80, borderRadius:40 }} /> : <View style={{ width:80, height:80, borderRadius:40, backgroundColor:'#ddd', alignItems:'center', justifyContent:'center' }}><Text>Add Avatar</Text></View>}
        </TouchableOpacity>
      </View>
      <View style={{ marginBottom:24 }}>
        <Text>Partner B Name</Text>
        <TextInput value={partnerBName} onChangeText={setPartnerBName} style={{ borderWidth:1, borderRadius:8, padding:8, marginTop:8 }} />
        <TouchableOpacity onPress={() => pickImage(setAvatarB)} style={{ marginTop:8, alignItems:'center' }}>
          {avatarB ? <Image source={{ uri:avatarB }} style={{ width:80, height:80, borderRadius:40 }} /> : <View style={{ width:80, height:80, borderRadius:40, backgroundColor:'#ddd', alignItems:'center', justifyContent:'center' }}><Text>Add Avatar</Text></View>}
        </TouchableOpacity>
      </View>
      {error ? <Text style={{ color:'red', marginBottom:12 }}>{error}</Text> : null}
      {submitting ? <ActivityIndicator accessibilityLabel="Creating account" size="small" /> : <Button title="Create Account" onPress={handleSignup} disabled={!canContinue} />}
    </SafeAreaView>
  );
}
