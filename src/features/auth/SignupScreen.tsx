import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, ActivityIndicator } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../store';
import { setUser, setLoading, setError } from './authSlice';
import { AuthService } from '../../api/firebase';

const SignupScreen = ({ navigation }: any) => {
    const dispatch = useDispatch();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const { loading, error } = useSelector((state: RootState) => state.auth);

    const handleSignup = async () => {
        if (!email || !password) {
            dispatch(setError('Please fill in all fields'));
            return;
        }
        dispatch(setLoading(true));
        dispatch(setError(null));
        try {
            const user = await AuthService.signUp(email, password);
            dispatch(setUser({ uid: user?.uid, email: user?.email }));
        } catch (err: any) {
            dispatch(setError(err.toString()));
        } finally {
            dispatch(setLoading(false));
        }
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Sign Up</Text>

            {error && <Text style={styles.errorText}>{error}</Text>}

            <TextInput
                placeholder="Email"
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
            />
            <TextInput
                placeholder="Password"
                secureTextEntry
                style={styles.input}
                value={password}
                onChangeText={setPassword}
            />

            <TouchableOpacity
                style={[styles.button, loading && styles.buttonDisabled]}
                onPress={handleSignup}
                disabled={loading}
            >
                {loading ? (
                    <ActivityIndicator color="#fff" />
                ) : (
                    <Text style={styles.buttonText}>Sign Up</Text>
                )}
            </TouchableOpacity>

            <TouchableOpacity onPress={() => navigation.navigate('Login')} disabled={loading}>
                <Text style={styles.link}>Already have an account? Login</Text>
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, justifyContent: 'center', padding: 20, backgroundColor: '#fff' },
    title: { fontSize: 32, fontWeight: 'bold', marginBottom: 40, color: '#333' },
    errorText: { color: '#FF3B30', marginBottom: 15, textAlign: 'center' },
    input: { borderBottomWidth: 1, borderBottomColor: '#ccc', marginBottom: 20, padding: 10, fontSize: 16 },
    button: { backgroundColor: '#007AFF', padding: 15, borderRadius: 10, alignItems: 'center', height: 55, justifyContent: 'center' },
    buttonDisabled: { backgroundColor: '#A0CCFF' },
    buttonText: { color: '#fff', fontSize: 18, fontWeight: '600' },
    link: { marginTop: 20, color: '#007AFF', textAlign: 'center' },
});

export default SignupScreen;
