package com.platform.service;

import com.platform.dto.request.ServiceTypeRequest;
import com.platform.entity.Business;
import com.platform.entity.ServiceType;
import com.platform.repository.BusinessRepository;
import com.platform.repository.ServiceTypeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.List;

// Hizmet türü CRUD + toplu değişim.
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ServiceTypeService {

    private final ServiceTypeRepository serviceTypeRepository;
    private final BusinessRepository businessRepository;

    public List<ServiceType> getByBusinessId(Long businessId) {
        return serviceTypeRepository.findByBusinessIdOrderByDisplayOrderAsc(businessId);
    }

    @Transactional
    public ServiceType add(Long businessId, ServiceTypeRequest req) {
        Business business = loadBusiness(businessId);

        ServiceType st = new ServiceType();
        st.setBusiness(business);
        st.setName(req.getName());
        st.setDisplayOrder(req.getDisplayOrder() != null ? req.getDisplayOrder() : 0);

        return serviceTypeRepository.save(st);
    }

    @Transactional
    public void delete(Long id) {
        if (!serviceTypeRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND,
                    "Hizmet türü bulunamadı: id=" + id);
        }
        serviceTypeRepository.deleteById(id);
    }

    // Toplu değişim — "tüm hizmetlerimi şu listeyle değiştir"
    // Vendor formundaki "Hizmet Türleri" yönetiminde kolay kullanım sağlar.
    @Transactional
    public List<ServiceType> replaceAll(Long businessId, List<ServiceTypeRequest> requests) {
        Business business = loadBusiness(businessId);

        // Eskileri sil
        serviceTypeRepository.deleteByBusinessId(businessId);

        // Yenileri ekle (sıra otomatik atanır eğer verilmezse)
        List<ServiceType> result = new ArrayList<>();
        int order = 0;
        for (ServiceTypeRequest req : requests) {
            ServiceType st = new ServiceType();
            st.setBusiness(business);
            st.setName(req.getName());
            st.setDisplayOrder(req.getDisplayOrder() != null ? req.getDisplayOrder() : order);
            order++;
            result.add(serviceTypeRepository.save(st));
        }
        return result;
    }

    private Business loadBusiness(Long businessId) {
        return businessRepository.findById(businessId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "İşletme bulunamadı: id=" + businessId));
    }
}