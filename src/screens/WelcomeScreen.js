import React from 'react';
import { View, Text, StyleSheet, Image, SafeAreaView } from 'react-native';
import CustomButton from '../components/CustomButton';

const WelcomeScreen = ({ navigation }) => {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.imageContainer}>
          <Image 
            source={{ uri: 'https://cdn-icons-png.flaticon.com/512/3014/3014444.png' }} 
            style={styles.logo} 
            resizeMode="contain"
          />
        </View>
        
        <Text style={styles.title}>QuickBite</Text>
        <Text style={styles.subtitle}>
          Delicious food delivered fast to your door. Experience the best dining at home.
        </Text>
        
        <View style={styles.buttonContainer}>
          <CustomButton 
            title="Log In" 
            onPress={() => navigation.navigate('Login')}
            style={{ marginBottom: 15 }}
          />
          <CustomButton 
            title="Create an Account" 
            type="secondary"
            onPress={() => navigation.navigate('Signup')}
          />
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF',
  },
  content: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageContainer: {
    width: 200,
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 30,
    backgroundColor: '#FFF0F0',
    borderRadius: 100,
  },
  logo: {
    width: 120,
    height: 120,
  },
  title: {
    fontSize: 36,
    fontWeight: '900',
    color: '#333',
    marginBottom: 10,
    letterSpacing: 1,
  },
  subtitle: {
    fontSize: 16,
    color: '#888',
    textAlign: 'center',
    marginBottom: 50,
    lineHeight: 24,
    paddingHorizontal: 10,
  },
  buttonContainer: {
    width: '100%',
  }
});

export default WelcomeScreen;
