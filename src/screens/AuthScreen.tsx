import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Image, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { Mail, Lock, Phone, User, ArrowRight, ArrowLeft } from 'lucide-react-native';
import { useAuthStore } from '../store/useStore';
import { auth, db } from '../lib/firebase';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  updateProfile,
  sendPasswordResetEmail
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';

export const AuthScreen = ({ initialMode = 'login', onBack }: { initialMode?: 'login' | 'register', onBack?: () => void }) => {
  const [isLogin, setIsLogin] = useState(initialMode === 'login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [successMessage, setSuccessMessage] = useState('');
  const { setUser } = useAuthStore();

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!email) newErrors.email = 'Email обязателен';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) newErrors.email = 'Некорректный email';
    
    if (!password) newErrors.password = 'Пароль обязателен';
    else if (password.length < 6) newErrors.password = 'Пароль должен быть не менее 6 символов';

    if (!isLogin) {
      if (!name) newErrors.name = 'Имя обязательно';
      if (!phone) newErrors.phone = 'Телефон обязателен';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleAuth = async () => {
    setSuccessMessage('');
    if (!validate()) return;

    setLoading(true);
    try {
      if (isLogin) {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const firebaseUser = userCredential.user;
        
        let role: 'tourist' | 'guide' | 'admin' = 'tourist';
        let displayName = firebaseUser.displayName || 'Путешественник';

        try {
          const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
          if (userDoc.exists()) {
            const data = userDoc.data();
            if (data.status === 'blocked') {
              await auth.signOut();
              setErrors({ auth: 'Ваш аккаунт заблокирован' });
              setLoading(false);
              return;
            }
            if (data.role) role = data.role as any;
            if (data.name) displayName = data.name;
          }
        } catch (dbError) {
          console.error("Failed to fetch user from firestore", dbError);
        }

        if (role === 'guide') {
          await setDoc(doc(db, 'guideDirectory', firebaseUser.uid), { name: displayName });
        }
        setUser({
          id: firebaseUser.uid,
          email: firebaseUser.email || '',
          name: displayName,
          role: role,
        }, 'firebase-token');
      } else {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const firebaseUser = userCredential.user;
        await updateProfile(firebaseUser, { displayName: name });
        
        // Save user data to Firestore
        const userDocRef = doc(db, 'users', firebaseUser.uid);
        try {
          await setDoc(userDocRef, {
            email: firebaseUser.email,
            name: name,
            phone: phone || '',
            role: 'tourist',
            createdAt: new Date().toISOString()
          });
        } catch (dbError) {
          console.error("Failed to save user to firestore", dbError);
        }

        // We want to force the user to login manually
        await auth.signOut();
        setIsLogin(true);
        setSuccessMessage('Регистрация прошла успешно. Теперь вы можете войти в свой аккаунт.');
      }
    } catch (error: any) {
      if (error.code === 'auth/operation-not-allowed') {
        setErrors({ auth: 'Обязательно включите "Email/Password" провайдер в Firebase Console.' });
      } else if (error.code === 'auth/email-already-in-use') {
        setErrors({ email: 'Этот email уже используется' });
      } else if (error.code === 'auth/invalid-credential') {
        setErrors({ auth: 'Неверный email или пароль' });
      } else {
        setErrors({ auth: error.message });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    setErrors({});
    setSuccessMessage('');
    if (!email) {
      setErrors({ email: 'Введите email для сброса пароля' });
      return;
    }
    setLoading(true);
    try {
      await sendPasswordResetEmail(auth, email);
      setSuccessMessage(`Ссылка для смены пароля отправлена на ${email}. Если письма нет, проверьте папку "Спам".`);
    } catch (error: any) {
      console.error('Password reset error:', error);
      if (error.code === 'auth/user-not-found') {
        setErrors({ email: 'Пользователь с таким email не найден' });
      } else {
        setErrors({ auth: 'Не удалось отправить ссылку. Проверьте правильность email.' });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {onBack && (
        <TouchableOpacity style={styles.backBtn} onPress={onBack}>
          <ArrowLeft size={24} color="#111827" />
        </TouchableOpacity>
      )}

      <View style={styles.header}>
        <View style={styles.logoContainer}>
          <Image 
            source={{ uri: 'https://cdn-icons-png.flaticon.com/512/826/826070.png' }} 
            style={styles.logo}
          />
        </View>
        <Text style={styles.title}>{isLogin ? 'С возвращением!' : 'Создать аккаунт'}</Text>
        <Text style={styles.subtitle}>
          {isLogin ? 'Войдите, чтобы продолжить планирование' : 'Зарегистрируйтесь для доступа ко всем функциям'}
        </Text>
      </View>

      <View style={styles.form}>
        {successMessage ? <Text style={styles.successBanner}>{successMessage}</Text> : null}
        {errors.auth && <Text style={styles.errorBanner}>{errors.auth}</Text>}
        
        {!isLogin && (
          <View style={styles.inputGroup}>
            <View style={[styles.inputContainer, errors.name ? styles.inputError : null]}>
              <User size={20} color={errors.name ? "#ef4444" : "#9ca3af"} />
              <TextInput 
                style={styles.input} 
                placeholder="Имя Фамилия" 
                value={name}
                onChangeText={(val) => { setName(val); setErrors({...errors, name: ''}); }}
              />
            </View>
            {errors.name ? <Text style={styles.errorText}>{errors.name}</Text> : null}
          </View>
        )}

        <View style={styles.inputGroup}>
          <View style={[styles.inputContainer, errors.email ? styles.inputError : null]}>
            <Mail size={20} color={errors.email ? "#ef4444" : "#9ca3af"} />
            <TextInput 
              style={styles.input} 
              placeholder="Email" 
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={(val) => { setEmail(val); setErrors({...errors, email: '', auth: ''}); }}
            />
          </View>
          {errors.email ? <Text style={styles.errorText}>{errors.email}</Text> : null}
        </View>

        {!isLogin && (
          <View style={styles.inputGroup}>
            <View style={[styles.inputContainer, errors.phone ? styles.inputError : null]}>
              <Phone size={20} color={errors.phone ? "#ef4444" : "#9ca3af"} />
              <TextInput 
                style={styles.input} 
                placeholder="Телефон" 
                keyboardType="phone-pad"
                value={phone}
                onChangeText={(val) => { setPhone(val); setErrors({...errors, phone: ''}); }}
              />
            </View>
            {errors.phone ? <Text style={styles.errorText}>{errors.phone}</Text> : null}
          </View>
        )}

        <View style={styles.inputGroup}>
          <View style={[styles.inputContainer, errors.password ? styles.inputError : null]}>
            <Lock size={20} color={errors.password ? "#ef4444" : "#9ca3af"} />
            <TextInput 
              style={styles.input} 
              placeholder="Пароль" 
              secureTextEntry
              value={password}
              onChangeText={(val) => { setPassword(val); setErrors({...errors, password: '', auth: ''}); }}
            />
          </View>
          {errors.password ? <Text style={styles.errorText}>{errors.password}</Text> : null}
        </View>

        {isLogin && (
          <TouchableOpacity style={styles.forgotBtn} onPress={handleForgotPassword}>
            <Text style={styles.forgotText}>Забыли пароль?</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity 
          style={styles.authBtn} 
          onPress={handleAuth}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Text style={styles.authBtnText}>{isLogin ? 'Войти' : 'Зарегистрироваться'}</Text>
              <ArrowRight size={20} color="#fff" style={{ marginLeft: 8 }} />
            </>
          )}
        </TouchableOpacity>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            {isLogin ? 'Нет аккаунта?' : 'Уже есть аккаунт?'}
          </Text>
          <TouchableOpacity onPress={() => {
            setIsLogin(!isLogin);
            setSuccessMessage('');
            setErrors({});
          }}>
            <Text style={styles.footerLink}>
              {isLogin ? ' Зарегистрироваться' : ' Войти'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  content: { padding: 32, paddingBottom: 60 },
  header: { alignItems: 'center', marginTop: 40, marginBottom: 40 },
  logoContainer: { padding: 16, backgroundColor: '#f3f4f6', borderRadius: 24, marginBottom: 24 },
  logo: { width: 64, height: 64 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#111827', textAlign: 'center' },
  subtitle: { fontSize: 16, color: '#6b7280', textAlign: 'center', marginTop: 8, paddingHorizontal: 20 },
  form: { gap: 8 },
  inputGroup: { marginBottom: 16 },
  inputContainer: { 
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#f9fafb', 
    paddingHorizontal: 16, borderRadius: 16, borderWidth: 1, borderColor: '#f3f4f6',
    minHeight: 60
  },
  input: { 
    flex: 1, 
    height: 48, 
    marginLeft: 12, 
    fontSize: 16, 
    color: '#111827',
    paddingVertical: 10
  },
  forgotBtn: { alignSelf: 'flex-end', marginBottom: 24 },
  forgotText: { color: '#2563eb', fontWeight: '600', fontSize: 14 },
  authBtn: { 
    backgroundColor: '#2563eb', paddingVertical: 18, borderRadius: 16, 
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    shadowColor: '#2563eb', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 10, elevation: 5
  },
  authBtnText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  backBtn: { marginBottom: 20, width: 40, height: 40, justifyContent: 'center' },
  errorBanner: { color: '#fff', backgroundColor: '#ef4444', padding: 12, borderRadius: 12, textAlign: 'center', marginBottom: 16, fontWeight: 'bold' },
  successBanner: { color: '#166534', backgroundColor: '#dcfce7', padding: 12, borderRadius: 12, textAlign: 'center', marginBottom: 16, fontWeight: 'bold' },
  errorText: { color: '#ef4444', fontSize: 12, marginTop: 4, marginLeft: 16 },
  inputError: { borderColor: '#ef4444' },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 40 },
  footerText: { color: '#6b7280', fontSize: 14 },
  footerLink: { color: '#2563eb', fontWeight: 'bold', fontSize: 14 },
});
