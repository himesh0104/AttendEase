import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { aiService } from '../../services/api';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  type?: string;
}

export default function AIChatScreen() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [memoryCount, setMemoryCount] = useState(0);
  const scrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    loadMemory();
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollToEnd({ animated: true });
  }, [messages]);

  const loadMemory = async () => {
    try {
      const data = await aiService.getMemory();
      if (data.success && data.memory?.recentMessages?.length > 0) {
        setMessages(
          data.memory.recentMessages.map((m: any) => ({
            role: m.role,
            content: m.content,
            type: m.type,
          }))
        );
        setMemoryCount(data.memory.messageCount || 0);
      }
    } catch {
      // Silent load
    }
  };

  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    const userMsg: Message = { role: 'user', content: input.trim() };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const data = await aiService.chat(userMsg.content);
      if (data.success) {
        const aiMsg: Message = {
          role: 'assistant',
          content: data.response.message,
          type: data.response.type,
        };
        setMessages((prev) => [...prev, aiMsg]);
        if (data.response.memory) {
          setMemoryCount(data.response.memory.messageCount || 0);
        }
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: 'Sorry, something went wrong. Please try again.', type: 'error' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const clearMemory = async () => {
    try {
      await aiService.clearMemory();
      setMessages([]);
      setMemoryCount(0);
    } catch {}
  };

  const quickActions = [
    { label: '🎯 Will I be debarred?', msg: 'Will I be debarred?' },
    { label: '🔮 Simulate 5 classes', msg: 'What if I attend next 5 classes?' },
    { label: '📈 My trends', msg: 'Show my attendance trends' },
    { label: '💡 Suggestions', msg: 'How can I improve my attendance?' },
    { label: '📊 My report', msg: 'Generate my attendance report' },
    { label: '🧮 Classes needed', msg: 'How many classes do I need to attend?' },
  ];

  return (
    <View style={styles.container}>
      {/* Header */}
      <LinearGradient colors={['#0f172a', '#1e293b']} style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.statusDot} />
          <View>
            <Text style={styles.headerTitle}>🤖 AI Copilot</Text>
            <Text style={styles.headerSub}>
              Online{memoryCount > 0 ? ` • 🧠 ${memoryCount} msgs` : ''}
            </Text>
          </View>
        </View>
        {memoryCount > 0 && (
          <TouchableOpacity onPress={clearMemory} style={styles.clearBtn}>
            <Text style={styles.clearBtnText}>Clear</Text>
          </TouchableOpacity>
        )}
      </LinearGradient>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={90}
      >
        {/* Messages */}
        <ScrollView
          ref={scrollRef}
          style={styles.messagesContainer}
          contentContainerStyle={styles.messagesContent}
          showsVerticalScrollIndicator={false}
        >
          {messages.length === 0 && (
            <View style={styles.emptyState}>
              <Text style={styles.emptyEmoji}>🤖</Text>
              <Text style={styles.emptyText}>
                Hi! I'm your AttendEase AI.{'\n'}Ask me anything about your attendance.
              </Text>
              <View style={styles.quickActionsGrid}>
                {quickActions.map((action, i) => (
                  <TouchableOpacity
                    key={i}
                    style={styles.quickActionBtn}
                    onPress={() => setInput(action.msg)}
                  >
                    <Text style={styles.quickActionText}>{action.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          {messages.map((msg, i) => (
            <View
              key={i}
              style={[
                styles.messageBubble,
                msg.role === 'user' ? styles.userBubble : styles.aiBubble,
              ]}
            >
              {msg.role === 'user' ? (
                <LinearGradient
                  colors={['#6366F1', '#4F46E5']}
                  style={styles.userGradient}
                >
                  <Text style={styles.messageText}>{msg.content}</Text>
                </LinearGradient>
              ) : (
                <View style={styles.aiBackground}>
                  <Text style={styles.messageText}>{msg.content}</Text>
                </View>
              )}
            </View>
          ))}

          {loading && (
            <View style={styles.loadingContainer}>
              <View style={styles.aiBackground}>
                <ActivityIndicator size="small" color="#6366F1" />
              </View>
            </View>
          )}
        </ScrollView>

        {/* Quick actions when messages exist */}
        {messages.length > 0 && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.quickActionsBar}
            contentContainerStyle={styles.quickActionsBarContent}
          >
            {quickActions.slice(0, 4).map((action, i) => (
              <TouchableOpacity
                key={i}
                style={styles.quickActionSmall}
                onPress={() => setInput(action.msg)}
              >
                <Text style={styles.quickActionSmallText}>{action.label}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}

        {/* Input */}
        <View style={styles.inputContainer}>
          <TextInput
            value={input}
            onChangeText={setInput}
            placeholder="Ask about your attendance..."
            placeholderTextColor="#6B7280"
            style={styles.input}
            multiline
            maxLength={500}
            onSubmitEditing={sendMessage}
            returnKeyType="send"
          />
          <TouchableOpacity
            onPress={sendMessage}
            disabled={loading || !input.trim()}
            style={[styles.sendBtn, input.trim() ? styles.sendBtnActive : {}]}
          >
            <Text style={styles.sendBtnText}>↑</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0e1a',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 16,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#10B981',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#F9FAFB',
  },
  headerSub: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  clearBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  clearBtnText: {
    fontSize: 12,
    color: '#6B7280',
  },
  messagesContainer: {
    flex: 1,
  },
  messagesContent: {
    padding: 16,
    gap: 12,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 15,
    color: '#9CA3AF',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
  },
  quickActionsGrid: {
    width: '100%',
    gap: 8,
  },
  quickActionBtn: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: 'rgba(99, 102, 241, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(99, 102, 241, 0.15)',
  },
  quickActionText: {
    fontSize: 14,
    color: '#818CF8',
    fontWeight: '500',
  },
  messageBubble: {
    maxWidth: '82%',
  },
  userBubble: {
    alignSelf: 'flex-end',
  },
  aiBubble: {
    alignSelf: 'flex-start',
  },
  userGradient: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderBottomRightRadius: 4,
  },
  aiBackground: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderBottomLeftRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  messageText: {
    fontSize: 14,
    color: '#F9FAFB',
    lineHeight: 20,
  },
  loadingContainer: {
    alignSelf: 'flex-start',
  },
  quickActionsBar: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.04)',
    maxHeight: 44,
  },
  quickActionsBarContent: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 6,
  },
  quickActionSmall: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    marginRight: 6,
  },
  quickActionSmallText: {
    fontSize: 11,
    color: '#6B7280',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: 12,
    paddingBottom: 28,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.06)',
    gap: 8,
  },
  input: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 16,
    color: '#F9FAFB',
    fontSize: 14,
    maxHeight: 100,
  },
  sendBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(99, 102, 241, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendBtnActive: {
    backgroundColor: '#6366F1',
  },
  sendBtnText: {
    fontSize: 18,
    color: '#fff',
    fontWeight: '700',
  },
});
