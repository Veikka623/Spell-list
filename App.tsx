import { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TextInput, Button, FlatList, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';

type SpellListItem = {
  index: string;
  name: string;
  url: string;
};

type SpellDetails = {
  name: string;
  level: number;
  desc: string[];
};

export default function App() {
  const [allSpells, setAllSpells] = useState<SpellListItem[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedSpell, setSelectedSpell] = useState<SpellDetails | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    fetch('https://www.dnd5eapi.co/api/spells')
      .then((response) => response.json())
      .then((data) => {
        setAllSpells(data.results);
        setIsLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching spells:", error);
        setIsLoading(false);
      });
  }, []);

  const fetchSpellDetails = (spellIndex: string) => {
    setIsLoading(true);
    fetch(`https://www.dnd5eapi.co/api/spells/${spellIndex}`)
      .then((response) => response.json())
      .then((data) => {
        setSelectedSpell({
          name: data.name,
          level: data.level,
          desc: data.desc,
        });
        setIsLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching spell details:", error);
        setIsLoading(false);
      });
  };

  const getRandomSpell = () => {
    if (allSpells.length === 0) return;
    const randomIndex = Math.floor(Math.random() * allSpells.length);
    const randomSpell = allSpells[randomIndex];
    fetchSpellDetails(randomSpell.index);
  };

  const filteredSpells = allSpells.filter((spell) =>
    spell.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (isLoading && allSpells.length === 0) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" />
        <Text>Loading spells</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {selectedSpell ? (
        <View style={styles.detailsContainer}>
          <Text style={styles.title}>{selectedSpell.name}</Text>
          <Text style={styles.subtitle}>Level {selectedSpell.level} Spell</Text>
          <ScrollView style={styles.scrollText}>
            {selectedSpell.desc.map((paragraph, index) => (
              <Text key={index} style={styles.paragraph}>{paragraph}</Text>
            ))}
          </ScrollView>
          <Button title="Back to Search" onPress={() => setSelectedSpell(null)} />
        </View>
      ) : (
        <View style={styles.searchContainer}>
          <Text style={styles.title}>D&D 5e Spell List</Text>
          
          <Button title="Random spell" onPress={getRandomSpell} />
          
          <TextInput
            style={styles.input}
            placeholder="Search for a spell"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          
          <FlatList
            data={filteredSpells}
            keyExtractor={(item) => item.index}
            renderItem={({ item }) => (
              <TouchableOpacity onPress={() => fetchSpellDetails(item.index)}>
                <Text style={styles.listItem}>{item.name}</Text>
              </TouchableOpacity>
            )}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 50,
    paddingHorizontal: 20,
    backgroundColor: '#fff',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchContainer: {
    flex: 1,
    gap: 15,
  },
  detailsContainer: {
    flex: 1,
    gap: 10,
    paddingBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 18,
    fontStyle: 'italic',
    textAlign: 'center',
    marginBottom: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    borderRadius: 5,
    fontSize: 16,
  },
  listItem: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    fontSize: 18,
  },
  scrollText: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#eee',
    padding: 10,
    borderRadius: 5,
  },
  paragraph: {
    fontSize: 16,
    marginBottom: 10,
    lineHeight: 24,
  },
});