import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View, Image, TextInput, FlatList, ActivityIndicator, TouchableOpacity } from 'react-native';

export default function App() {
  const [isLoading, setLoading] = useState(true);

  const [foodData, setFoodData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [searchText, setSearchText] = useState('');
  const [selectedCategories, setSelectedCategories] = useState([])

  const getFood = async () => {
    try{
      const response = await fetch('https://www.themealdb.com/api/json/v1/1/filter.php?c=Seafood')
      const json = await response.json()
      setFoodData(json.meals)
      setFilteredData(json.meals);
    } catch(error){
      console.error(error)
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getFood()
  }, [])

  const handleSearch = (text) => {
    setSearchText(text);
  };

  // const searchFood = (text) => {
  //   if (text) {
  //     const newData = foodData.filter((item) => {
  //       const itemData = item.strMeal ? item.strMeal.toUpperCase() : ''.toUpperCase()
  //       const textData = text.toUpperCase()

  //       return itemData.indexOf(textData) > -1
  //     })

  //     setFilteredData(newData)
  //     setSearch(text)
  //   } else {
  //     setFilteredData(foodData);
  //     setSearch(text)
  //   }
  // }

  const dataCategory = [
    {id: 1, category: 'Salmon'},
    {id: 2, category: 'Soup'},
    {id: 3, category: 'Fish'},
    {id: 4, category: 'Pie'},
    {id: 5, category: 'Thai'},
  ]

  const toggleCategory = (categoryName) => {
    let newSelected = [...selectedCategories];
    
    if (newSelected.includes(categoryName)) {
      newSelected = newSelected.filter(name => name !== categoryName);
    } else {
      newSelected.push(categoryName);
    }

    setSelectedCategories(newSelected);
  };

  useEffect(() => {
    let result = foodData;

    if (searchText) {
      result = result.filter(item => 
        item.strMeal.toUpperCase().includes(searchText.toUpperCase())
      );
    }

    if (selectedCategories.length > 0) {
      result = result.filter(item => {
        return selectedCategories.some(category => 
          item.strMeal.toLowerCase().includes(category.toLowerCase())
        );
      });
    }

    setFilteredData(result);

  }, [foodData, searchText, selectedCategories]);

  const renderDataCategory = ({item}) => {
    const isSelected = selectedCategories.includes(item.category);

    return(
        <TouchableOpacity 
          onPress={() => toggleCategory(item.category)}
          style={[styles.categoryContainer, {backgroundColor: isSelected ? 'blue' : '#f0f0f0' }]}
          >
          <Text style={[styles.textCategory, {color: isSelected ? 'white' : 'black'}]}>{item.category}</Text>
        </TouchableOpacity>
    )
  }
  
  return (
    <View style={styles.container}>
      <Text style={styles.header}>React Food</Text>
      <TextInput 
        style={styles.textInput} 
        placeholder='Search Food'
        value={searchText}
        onChangeText={(text) => handleSearch(text)}
        />
      <View style={{ height: 40, marginVertical: 20 }}>
        <FlatList 
          data={dataCategory} 
          renderItem={renderDataCategory} 
          keyExtractor={(item) => item.id.toString()} 
          horizontal={true} 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 10 }}
          extraData={selectedCategories}
        />
      </View>
      {isLoading ? (
        <ActivityIndicator size="large" color="blue"/>
      ) : (
        <FlatList 
          style={{ flex: 1, width: '100%', paddingHorizontal: 20 }} 
          data={filteredData} 
          keyExtractor={({idMeal}) => idMeal} 
          renderItem={({item}) => (
            <View style={styles.foodItem}>
              <Image style={{ width: 80, height: 80, borderRadius: 10 }} source={{ uri: item.strMealThumb }}/>
              <Text style={styles.foodTitle}>
                {item.strMeal}
              </Text>
            </View>
          )}
          ListEmptyComponent={
            <Text style={{ textAlign: 'center', marginTop: 20, color: 'gray' }}>
              Empty.
            </Text>
          }
        />
      )}
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    paddingTop: 50
  },
  categoryContainer: {
    // backgroundColor: '#f0f0f0',
    padding: 10,
    borderRadius: 20,
    marginRight: 10,
    justifyContent: 'center',
  },
  header: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'blue',
    marginBottom: 10,
    textAlign: 'center',
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    height: 40,
    padding: 10,
    marginHorizontal: 20,
    marginBottom: 10,
  },
  textCategory: {
    fontSize: 14,
    fontWeight: '600',
  },
  foodItem: {
    flexDirection: 'row',
    marginBottom: 15,
    backgroundColor: 'white',
    elevation: 2, 
    borderRadius: 10,
    padding: 10,
  },
  foodTitle: {
    marginLeft: 15, 
    flex: 1, 
    justifyContent: 'center', 
    fontSize: 16,
    fontWeight: 500,
    flexWrap: 'wrap',
  }
});