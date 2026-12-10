import React from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { Card, List, Text, useTheme } from 'react-native-paper';

const faqs = [
  { question: 'How do I change my profile photo?', answer: 'Open Edit Profile and choose a new photo from your gallery.' },
  { question: 'How do I switch to dark mode?', answer: 'Use the Dark mode toggle in Settings.' },
  { question: 'How can I update my contact details?', answer: 'Tap Edit profile and update your phone, name, or profile information.' },
  { question: 'Who can I contact for support?', answer: 'Use the Contact support option in settings for help from our team.' }
];

export function FAQScreen() {
  const theme = useTheme();

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]} contentContainerStyle={styles.content}>
      <Card style={styles.card}>
        <Card.Content>
          <Text variant="titleLarge">FAQ</Text>
          {faqs.map((item, index) => (
            <List.Accordion
              key={index}
              title={item.question}
              titleStyle={styles.question}
              style={styles.accordion}
              left={(props) => <List.Icon {...props} icon="help-circle-outline" />}
            >
              <Text style={styles.answer}>{item.answer}</Text>
            </List.Accordion>
          ))}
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
  card: {
    borderRadius: 16
  },
  question: {
    fontWeight: '600'
  },
  answer: {
    marginTop: 8,
    color: '#475569',
    lineHeight: 20
  },
  accordion: {
    backgroundColor: 'transparent'
  }
});
