import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { cityService } from '../services/cityService';
import { categoryService } from '../services/categoryService';

const CityContext = createContext(null);

export const CityProvider = ({ children }) => {
  const [cities, setCities] = useState([]);
  const [cityNames, setCityNames] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCity, setSelectedCity] = useState(() => {
    return localStorage.getItem('selectedCity') || '';
  });
  const [loaded, setLoaded] = useState(false);

  // Şehir listesini yenile — admin yeni şehir/ilçe ekleyince UI tazelensin
  const refreshCities = useCallback(async () => {
    try {
      const data = await cityService.list();
      setCities(data);
      const distinct = [...new Set(data.map(c => c.name))];
      setCityNames(distinct);
    } catch {
      // sessizce geç
    }
  }, []);

  useEffect(() => {
    Promise.all([
      cityService.list().catch(() => []),
      categoryService.list().catch(() => []),
    ]).then(([citiesData, categoriesData]) => {
      setCities(citiesData);
      setCategories(categoriesData);
      const distinct = [...new Set(citiesData.map(c => c.name))];
      setCityNames(distinct);
      setLoaded(true);
    });
  }, []);

  useEffect(() => {
    if (selectedCity) {
      localStorage.setItem('selectedCity', selectedCity);
    } else {
      localStorage.removeItem('selectedCity');
    }
  }, [selectedCity]);

  const getCityIdByName = (cityName) => {
    if (!cityName) return null;
    const merkez = cities.find(c => c.name === cityName && c.district === 'Merkez');
    if (merkez) return merkez.id;
    const any = cities.find(c => c.name === cityName);
    return any?.id || null;
  };

  const getDistrictsByCity = (cityName) => {
    return cities.filter(c => c.name === cityName);
  };

  return (
    <CityContext.Provider value={{
      cities, cityNames, categories,
      selectedCity, setSelectedCity,
      getCityIdByName, getDistrictsByCity,
      loaded,
      refreshCities,
    }}>
      {children}
    </CityContext.Provider>
  );
};

export const useCities = () => {
  const ctx = useContext(CityContext);
  if (!ctx) throw new Error('useCities must be used within CityProvider');
  return ctx;
};