
import { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '../../lib/supabase';

type Note = {
  id: string;
  content: string;
};

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [register, setRegister] = useState(false);
  const [message, setMessage] = useState('');
  const [content, setContent] = useState('');
  const [notes, setNotes] = useState<Note[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data, error }) => {
      setSession(data.session);
      if (error) setMessage(error.message);
      setLoading(false);
    });

    const { data: { subscription } } =
      supabase.auth.onAuthStateChange((_event, session) => {
        setSession(session);
      });

    return () => subscription.unsubscribe();
  }, []);

  const userId = session?.user.id;

  useEffect(() => {
    let active = true;
    setNotes([]);
    setContent('');
    setEditingId(null);

    if (userId) {
      supabase
        .from('notes')
        .select('id, content')
        .eq('user_id', userId)
        .then(({ data, error }) => {
          if (!active) return;
          if (error) setMessage(error.message);
          else setNotes(data ?? []);
        });
    }

    return () => {
      active = false;
    };
  }, [userId]);

  async function authenticate() {
    setMessage('');

    if (!email.trim() || !password) {
      setMessage('Unesi e-mail i lozinku.');
      return;
    }

    if (password.length < 6) {
      setMessage('Lozinka mora imati najmanje 6 znakova.');
      return;
    }

    setBusy(true);

    try {
      if (register) {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
        });

        if (error) throw error;

        if (!data.session) {
          setMessage('Provjeri e-mail i potvrdi registraciju.');
          setRegister(false);
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

        if (error) throw error;
      }

      setPassword('');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Došlo je do pogreške.');
    } finally {
      setBusy(false);
    }
  }

  async function saveNote() {
    if (!content.trim() || !userId) return;

    setBusy(true);
    setMessage('');

    try {
      if (editingId) {
        const { data, error } = await supabase
          .from('notes')
          .update({ content: content.trim() })
          .eq('id', editingId)
          .eq('user_id', userId)
          .select('id, content')
          .single();

        if (error) throw error;

        setNotes(previous =>
          previous.map(note => note.id === editingId ? data : note)
        );
      } else {
        const { data, error } = await supabase
          .from('notes')
          .insert({
            content: content.trim(),
            user_id: userId,
          })
          .select('id, content')
          .single();

        if (error) throw error;

        setNotes(previous => [data, ...previous]);
      }

      setContent('');
      setEditingId(null);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Spremanje nije uspjelo.');
    } finally {
      setBusy(false);
    }
  }

  async function deleteNote(id: string) {
    if (!userId) return;

    setBusy(true);
    setMessage('');

    try {
      const { error } = await supabase
        .from('notes')
        .delete()
        .eq('id', id)
        .eq('user_id', userId);

      if (error) throw error;

      setNotes(previous => previous.filter(note => note.id !== id));

      if (editingId === id) {
        setEditingId(null);
        setContent('');
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Brisanje nije uspjelo.');
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    setBusy(true);
    setMessage('');

    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;

      setNotes([]);
      setContent('');
      setEditingId(null);
      setPassword('');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Odjava nije uspjela.');
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  if (!session) {
    return (
      <View style={styles.center}>
        <View style={styles.card}>
          <Text style={styles.title}>Moje bilješke</Text>

          <Text style={styles.subtitle}>
            {register ? 'Izradi novi račun' : 'Prijavi se u svoj račun'}
          </Text>

          <TextInput
            style={styles.input}
            placeholder="E-mail"
            placeholderTextColor="#64748b"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
          />

          <TextInput
            style={styles.input}
            placeholder="Lozinka"
            placeholderTextColor="#64748b"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          <TouchableOpacity
            style={styles.button}
            onPress={authenticate}
            disabled={busy}
          >
            <Text style={styles.buttonText}>
              {busy ? 'Pričekaj...' : register ? 'Registriraj se' : 'Prijavi se'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            disabled={busy}
            onPress={() => {
              setRegister(!register);
              setMessage('');
            }}
          >
            <Text style={styles.link}>
              {register
                ? 'Već imaš račun? Prijavi se'
                : 'Nemaš račun? Registriraj se'}
            </Text>
          </TouchableOpacity>

          <Text style={styles.message}>{message}</Text>
        </View>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.page}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.title}>Moje bilješke</Text>

      <Text style={styles.subtitle}>{session.user.email}</Text>

      <TouchableOpacity
        style={styles.logout}
        onPress={logout}
        disabled={busy}
      >
        <Text style={styles.buttonText}>Odjava</Text>
      </TouchableOpacity>

      <TextInput
        style={[styles.input, styles.noteInput]}
        placeholder="Napiši svoju bilješku..."
        placeholderTextColor="#64748b"
        value={content}
        onChangeText={setContent}
        multiline
        editable={!busy}
      />

      <TouchableOpacity
        style={styles.button}
        onPress={saveNote}
        disabled={busy || !content.trim()}
      >
        <Text style={styles.buttonText}>
          {editingId ? 'Spremi promjene' : 'Spremi bilješku'}
        </Text>
      </TouchableOpacity>

      {editingId && (
        <TouchableOpacity
          disabled={busy}
          onPress={() => {
            setEditingId(null);
            setContent('');
          }}
        >
          <Text style={styles.link}>Odustani od uređivanja</Text>
        </TouchableOpacity>
      )}

      <Text style={styles.message}>{message}</Text>

      <Text style={styles.heading}>Spremljene bilješke</Text>

      {notes.length === 0 && (
        <Text style={styles.subtitle}>Još nemaš bilješki.</Text>
      )}

      {notes.map(note => (
        <View key={note.id} style={styles.note}>
          <Text style={styles.noteText}>{note.content}</Text>

          <View style={styles.actions}>
            <TouchableOpacity
              style={styles.edit}
              disabled={busy}
              onPress={() => {
                setContent(note.content);
                setEditingId(note.id);
              }}
            >
              <Text style={styles.buttonText}>Uredi</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.delete}
              disabled={busy}
              onPress={() => deleteNote(note.id)}
            >
              <Text style={styles.buttonText}>Obriši</Text>
            </TouchableOpacity>
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f1f5f9',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f1f5f9',
    padding: 20,
  },
  page: {
    padding: 24,
    paddingTop: 50,
    width: '100%',
    maxWidth: 700,
    alignSelf: 'center',
  },
  card: {
    backgroundColor: '#ffffff',
    padding: 25,
    borderRadius: 18,
    width: '100%',
    maxWidth: 420,
  },
  title: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#0f172a',
    textAlign: 'center',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: '#64748b',
    textAlign: 'center',
    marginBottom: 20,
  },
  input: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 10,
    padding: 14,
    fontSize: 16,
    color: '#0f172a',
    marginBottom: 14,
  },
  noteInput: {
    minHeight: 120,
    textAlignVertical: 'top',
  },
  button: {
    backgroundColor: '#2563eb',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 10,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  link: {
    color: '#2563eb',
    textAlign: 'center',
    marginTop: 15,
  },
  message: {
    color: '#b45309',
    textAlign: 'center',
    marginVertical: 10,
  },
  heading: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#0f172a',
    marginBottom: 15,
  },
  note: {
    backgroundColor: '#ffffff',
    padding: 18,
    borderRadius: 12,
    marginBottom: 12,
  },
  noteText: {
    fontSize: 17,
    color: '#0f172a',
    marginBottom: 15,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
  },
  edit: {
    backgroundColor: '#2563eb',
    padding: 10,
    borderRadius: 8,
  },
  delete: {
    backgroundColor: '#dc2626',
    padding: 10,
    borderRadius: 8,
  },
  logout: {
    backgroundColor: '#475569',
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 20,
  },
});
