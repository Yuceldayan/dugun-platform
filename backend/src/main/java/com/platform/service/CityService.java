package com.platform.service;

import com.platform.dto.request.CityCreateRequest;
import com.platform.dto.request.CityUpdateRequest;
import com.platform.dto.response.CityAdminResponse;
import com.platform.entity.City;
import com.platform.repository.BusinessRepository;
import com.platform.repository.CityRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class CityService {

    private final CityRepository cityRepository;
    private final BusinessRepository businessRepository;

    // ============ Public ============

    public List<City> getAllActive() {
        return cityRepository.findByActiveTrue();
    }

    public List<City> getDistrictsOf(String cityName) {
        return cityRepository.findByNameAndActiveTrue(cityName);
    }

    // ============ Admin ============

    public List<CityAdminResponse> getAllAdmin() {
        return cityRepository.findAllByOrderByNameAscDistrictAsc().stream()
                .map(c -> CityAdminResponse.from(c, businessRepository.countByCityId(c.getId())))
                .toList();
    }

    public CityAdminResponse getByIdAdmin(Long id) {
        City c = cityRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Şehir bulunamadı: id=" + id));
        return CityAdminResponse.from(c, businessRepository.countByCityId(c.getId()));
    }

    @Transactional
    public CityAdminResponse create(CityCreateRequest req) {
        String name = req.getName().trim();
        String district = req.getDistrict().trim();

        if (cityRepository.existsByNameAndDistrict(name, district)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Bu şehir-ilçe kombinasyonu zaten kayıtlı: " + name + " / " + district);
        }

        City city = new City();
        city.setName(name);
        city.setDistrict(district);
        city.setActive(req.getActive() == null || req.getActive());

        City saved = cityRepository.save(city);
        return CityAdminResponse.from(saved, 0L);
    }

    @Transactional
    public CityAdminResponse update(Long id, CityUpdateRequest req) {
        City city = cityRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Şehir bulunamadı: id=" + id));

        String newName = req.getName() != null ? req.getName().trim() : city.getName();
        String newDistrict = req.getDistrict() != null ? req.getDistrict().trim() : city.getDistrict();

        if (cityRepository.existsByNameAndDistrictAndIdNot(newName, newDistrict, id)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Bu şehir-ilçe kombinasyonu zaten kayıtlı: " + newName + " / " + newDistrict);
        }

        city.setName(newName);
        city.setDistrict(newDistrict);
        if (req.getActive() != null) {
            city.setActive(req.getActive());
        }

        City saved = cityRepository.save(city);
        return CityAdminResponse.from(saved, businessRepository.countByCityId(saved.getId()));
    }

    @Transactional
    public void delete(Long id) {
        City city = cityRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Şehir bulunamadı: id=" + id));

        long businessCount = businessRepository.countByCityId(id);
        if (businessCount > 0) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Bu şehir/ilçeye bağlı " + businessCount +
                    " işletme var. Önce onları taşı veya sil.");
        }

        cityRepository.delete(city);
    }
}