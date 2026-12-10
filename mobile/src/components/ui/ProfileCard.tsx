import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Avatar, Card, Text } from 'react-native-paper';

interface ProfileCardProps {
  name: string;
  subtitle?: string;
  image?: string;
}

export function ProfileCard({ name, subtitle, image }: ProfileCardProps) {
  return (
    <Card style={styles.card}>
      <Card.Content style={styles.content}>
        {image ? <Avatar.Image size={52} source={{ uri: image }} /> : <Avatar.Text size={52} label={name.slice(0, 2).toUpperCase()} />}
        <View style={styles.textWrap}>
          <Text variant="titleMedium">{name}</Text>
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        </View>
      </Card.Content>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    marginVertical: 8
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  textWrap: {
    marginLeft: 12
  },
  subtitle: {
    color: '#64748B',
    marginTop: 4
  }
});
