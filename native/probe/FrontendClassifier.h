#pragma once

#include <cstdint>
#include <mutex>
#include <string>
#include <string_view>
#include <nlohmann/json.hpp>

namespace tassel {

enum class PageKind {
    Main,
    SubApp,
    NextVip,
    Other
};

enum class ResourceKind {
    AppHtml,
    SubAppHtml,
    IndexHtml,
    HybridAppChunk,
    HybridRuntime,
    HybridVendors,
    Other
};

struct FrontendClassification {
    PageKind page = PageKind::Other;
    ResourceKind resource = ResourceKind::Other;
};

FrontendClassification classifyFrontendUrl(std::string_view url);
std::string_view toString(PageKind kind) noexcept;
std::string_view toString(ResourceKind kind) noexcept;

class ProbeTracker {
public:
    void recordResource(std::string_view url);
    void recordInjection(std::string_view url, PageKind page);
    nlohmann::json toJson() const;

private:
    mutable std::mutex mutex_;
    std::string mainUrl_;
    std::string hybridAppChunkUrl_;
    std::string lastInjectionPage_;
    std::uint64_t observedCount_ = 0;
    std::uint64_t injectionCount_ = 0;
};

} // namespace tassel
