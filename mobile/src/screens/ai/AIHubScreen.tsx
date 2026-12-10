import React, { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Button, Card, Chip, IconButton, Text, TextInput, useTheme } from 'react-native-paper';
import { travellerService } from '../../services/travellerService';
import { advancedFeatureService } from '../../services/advancedFeatureService';
import { EmptyState, ErrorState } from '../../components';

interface DestinationItem {
  _id?: string;
  destinationName?: string;
  state?: string;
  description?: string;
}

interface AiRecommendation {
  stop?: string;
  reason?: string;
  score?: number;
}

interface ChatMessage {
  role: 'user' | 'bot';
  text: string;
}

const faqResponses = [
  {
    keywords: ['profile', 'photo'],
    answer: 'Open Settings > Edit profile to update your profile photo and personal details.'
  },
  {
    keywords: ['booking', 'cancel'],
    answer: 'Use the Bookings tab to view your current bookings and cancel if your trip plans change.'
  },
  {
    keywords: ['payment', 'refund', 'invoice'],
    answer: 'Payment information, invoices, and refunds appear in the booking details after checkout.'
  },
  {
    keywords: ['destination', 'suggestion', 'recommend'],
    answer: 'Use the AI destination suggestions panel to explore top destinations based on your selected route.'
  }
];

export function AIHubScreen() {
  const theme = useTheme();
  const [destinations, setDestinations] = useState<DestinationItem[]>([]);
  const [source, setSource] = useState('Hyderabad');
  const [destination, setDestination] = useState('Visakhapatnam');
  const [selectedStops, setSelectedStops] = useState<string[]>([]);
  const [recommendations, setRecommendations] = useState<AiRecommendation[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingRecommendations, setLoadingRecommendations] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        const response = await travellerService.getDestinations({ limit: 8, page: 1 });
        const payload = (response.data?.data || response.data || []) as DestinationItem[];
        setDestinations(payload);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to load AI data');
      } finally {
        setLoading(false);
      }
    };

    void loadData();
  }, []);

  const destinationOptions = useMemo(() => destinations.map((item) => item.destinationName || 'Unknown'), [destinations]);

  const suggestedDestinations = useMemo(() => {
    if (!destinationOptions.length) {
      return [];
    }

    return destinationOptions
      .filter((item) => item.toLowerCase() !== destination.toLowerCase())
      .slice(0, 4);
  }, [destination, destinationOptions]);

  const budgetSummary = useMemo(() => {
    const base = 10000;
    const stopCost = selectedStops.length * 2200;
    const travelCost = selectedStops.length * 1200;
    return {
      estimate: `₹${(base + stopCost + travelCost).toLocaleString('en-IN')}`,
      nights: Math.max(1, selectedStops.length + 1),
      food: `₹${(selectedStops.length * 700).toLocaleString('en-IN')}`
    };
  }, [selectedStops.length]);

  const handleToggleStop = (stopName: string) => {
    setSelectedStops((current) =>
      current.includes(stopName) ? current.filter((item) => item !== stopName) : [...current, stopName]
    );
  };

  const loadRecommendations = async () => {
    setLoadingRecommendations(true);
    setError(null);

    try {
      const response = await advancedFeatureService.getItineraryRecommendations(source, destination, selectedStops);
      const payload = response.data?.data || response.data || {};
      setRecommendations(payload.recommendations || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load itinerary suggestions');
    } finally {
      setLoadingRecommendations(false);
    }
  };

  useEffect(() => {
    void loadRecommendations();
  }, [source, destination, selectedStops]);

  const handleChatSubmit = () => {
    if (!chatInput.trim()) {
      return;
    }

    const userMessage = chatInput.trim();
    const response = faqResponses.find((entry) =>
      entry.keywords.some((keyword) => userMessage.toLowerCase().includes(keyword))
    );

    setChatMessages((current) => [...current, { role: 'user', text: userMessage }]);
    setChatMessages((current) => [
      ...current,
      { role: 'bot', text: response?.answer || 'I’m here to help. Please try a different question or visit the FAQ for more details.' }
    ]);
    setChatInput('');
  };

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: theme.colors.background }]}> 
        <ActivityIndicator size="large" />
        <Text style={styles.loadingText}>Preparing AI travel suggestions...</Text>
      </View>
    );
  }

  if (error) {
    return <ErrorState title="AI experience error" message={error} />;
  }

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]} contentContainerStyle={styles.content}> 
      <Text variant="titleLarge" style={styles.heading}>AI Travel Assistant</Text>

      <Card style={styles.card}>
        <Card.Content>
          <View style={styles.row}> 
            <Text variant="titleMedium">AI Trip Planner</Text>
            <Button mode="text" onPress={loadRecommendations}>Refresh</Button>
          </View>
          <Text style={styles.cardText}>Generate route recommendations, suggested stops, and a budget overview powered by GoTrip AI.</Text>

          {loadingRecommendations ? (
            <ActivityIndicator style={styles.sectionLoader} />
          ) : recommendations.length ? (
            recommendations.map((item, index) => (
              <View key={`${item.stop}-${index}`} style={styles.recommendationItem}> 
                <Text style={styles.recommendationTitle}>{item.stop}</Text>
                <Text style={styles.recommendationSubtitle}>{item.reason}</Text>
                <Text style={styles.recommendationScore}>Score: {item.score ?? 0}</Text>
              </View>
            ))
          ) : (
            <Text style={styles.emptyText}>No AI recommendations available yet.</Text>
          )}
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Text variant="titleMedium">AI Budget Planner</Text>
          <Text style={styles.cardText}>Estimate travel, food, and stay costs based on your selected itinerary.</Text>
          <View style={styles.budgetRow}> 
            <View>
              <Text style={styles.budgetLabel}>Total estimate</Text>
              <Text style={styles.budgetValue}>{budgetSummary.estimate}</Text>
            </View>
            <View>
              <Text style={styles.budgetLabel}>Nights</Text>
              <Text style={styles.budgetValue}>{budgetSummary.nights}</Text>
            </View>
            <View>
              <Text style={styles.budgetLabel}>Food</Text>
              <Text style={styles.budgetValue}>{budgetSummary.food}</Text>
            </View>
          </View>
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Text variant="titleMedium">AI Destination Suggestions</Text>
          <Text style={styles.cardText}>Choose nearby destinations and attractions to enhance your itinerary.</Text>
          <View style={styles.chipRow}> 
            {suggestedDestinations.length ? (
              suggestedDestinations.map((item) => (
                <Chip key={item} style={styles.chip} onPress={() => setDestination(item)}>{item}</Chip>
              ))
            ) : (
              <Text style={styles.emptyText}>No destination suggestions available.</Text>
            )}
          </View>
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <View style={styles.row}> 
            <Text variant="titleMedium">AI FAQ Chatbot</Text>
            <IconButton icon="robot" size={22} />
          </View>
          <Text style={styles.cardText}>Ask questions about bookings, payments, profile settings, and trip planning.</Text>
          <TextInput
            label="Ask here"
            value={chatInput}
            onChangeText={setChatInput}
            mode="outlined"
            style={styles.chatInput}
            right={<TextInput.Icon icon="send" onPress={handleChatSubmit} />}
          />
          {chatMessages.length ? (
            chatMessages.map((message, index) => (
              <View key={`${message.role}-${index}`} style={[styles.chatRow, message.role === 'bot' ? styles.botMessage : styles.userMessage]}> 
                <Text style={styles.chatLabel}>{message.role === 'bot' ? 'GoTrip AI' : 'You'}</Text>
                <Text>{message.text}</Text>
              </View>
            ))
          ) : (
            <Text style={styles.emptyText}>Ask a question to get started.</Text>
          )}
        </Card.Content>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1
  },
  content: {
    padding: 16,
    paddingBottom: 40
  },
  heading: {
    marginBottom: 16
  },
  card: {
    marginBottom: 16,
    borderRadius: 18
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  cardText: {
    marginTop: 10,
    color: '#475569'
  },
  recommendationItem: {
    marginTop: 14,
    padding: 12,
    borderRadius: 14,
    backgroundColor: '#F8FAFC'
  },
  recommendationTitle: {
    fontSize: 15,
    fontWeight: '700'
  },
  recommendationSubtitle: {
    marginTop: 6,
    color: '#475569'
  },
  recommendationScore: {
    marginTop: 6,
    fontSize: 12,
    color: '#0B8F8F',
    fontWeight: '700'
  },
  budgetRow: {
    marginTop: 16,
    flexDirection: 'row',
    justifyContent: 'space-between'
  },
  budgetLabel: {
    color: '#64748B',
    fontSize: 12
  },
  budgetValue: {
    marginTop: 4,
    fontSize: 18,
    fontWeight: '700'
  },
  chipRow: {
    marginTop: 12,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8
  },
  chip: {
    marginBottom: 8
  },
  chatInput: {
    marginTop: 12
  },
  chatRow: {
    marginTop: 12,
    padding: 12,
    borderRadius: 14
  },
  botMessage: {
    backgroundColor: '#E0F2FE'
  },
  userMessage: {
    backgroundColor: '#F1F5F9'
  },
  chatLabel: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 6
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },
  loadingText: {
    marginTop: 12,
    fontSize: 15
  },
  sectionLoader: {
    marginTop: 12
  },
  emptyText: {
    marginTop: 12,
    color: '#64748B'
  }
});
