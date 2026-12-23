#include "probe/FrontendClassifier.h"

#include <algorithm>
#include <cctype>

namespace tassel {

namespace {
std::string toLowerCopy(std::string_view input) {
    std::string out(input);
    std::transform(out.begin(), out.end(), out.begin(), [](unsigned char c) {
        return static_cast<char>(std::tolower(c));
    });
    return out;
}

bool contains(std::string_view haystack, std::string_view needle) noexcept {
    return haystack.find(needle) != std::string_view::npos;
}

bool endsWith(std::string_view haystack, std::string_view suffix) noexcept {
    return haystack.size() >= suffix.size() &&
           haystack.substr(haystack.size() - suffix.size()) == suffix;
}

std::string_view stripQueryAndHash(std::string_view url) noexcept {
    const auto q = url.find('?');
    if (q != std::string_view::npos) {
        url = url.substr(0, q);
    }
    const auto h = url.find('#');
    if (h != std::string_view::npos) {
        url = url.substr(0, h);
    }
    return url;
}
} // namespace

FrontendClassification classifyFrontendUrl(std::string_view url) {
    const std::string lower = toLowerCopy(stripQueryAndHash(url));

    if (contains(lower, "/pub/app.html")) {
        return {PageKind::Main, ResourceKind::AppHtml};
    }
    if (contains(lower, "/pub/subapp.html")) {
        return {PageKind::SubApp, ResourceKind::SubAppHtml};
    }
    if (contains(lower, "/pub/index.html")) {
        return {PageKind::NextVip, ResourceKind::IndexHtml};
    }
    if (contains(lower, "/pub/hybrid/app.chunk.") && endsWith(lower, ".js")) {
        return {PageKind::Other, ResourceKind::HybridAppChunk};
    }
    if (contains(lower, "/pub/hybrid/runtime~app.bundle.") && endsWith(lower, ".js")) {
        return {PageKind::Other, ResourceKind::HybridRuntime};
    }
    if (contains(lower, "/pub/hybrid/vendors~app") && contains(lower, ".chunk.") &&
        endsWith(lower, ".js")) {
        return {PageKind::Other, ResourceKind::HybridVendors};
    }
    return {};
}

std::string_view toString(PageKind kind) noexcept {
    switch (kind) {
        case PageKind::Main: return "main";
        case PageKind::SubApp: return "subapp";
        case PageKind::NextVip: return "next-vip";
        case PageKind::Other:
        default: return "other";
    }
}

std::string_view toString(ResourceKind kind) noexcept {
    switch (kind) {
        case ResourceKind::AppHtml: return "app-html";
        case ResourceKind::SubAppHtml: return "subapp-html";
        case ResourceKind::IndexHtml: return "index-html";
        case ResourceKind::HybridAppChunk: return "hybrid-app-chunk";
        case ResourceKind::HybridRuntime: return "hybrid-runtime";
        case ResourceKind::HybridVendors: return "hybrid-vendors";
        case ResourceKind::Other:
        default: return "other";
    }
}

void ProbeTracker::recordResource(std::string_view url) {
    const auto info = classifyFrontendUrl(url);
    std::lock_guard<std::mutex> lock(mutex_);
    ++observedCount_;
    if (info.resource == ResourceKind::AppHtml && mainUrl_.empty()) {
        mainUrl_ = std::string(url);
    } else if (info.resource == ResourceKind::HybridAppChunk && hybridAppChunkUrl_.empty()) {
        hybridAppChunkUrl_ = std::string(url);
    }
}

void ProbeTracker::recordInjection(std::string_view url, PageKind page) {
    std::lock_guard<std::mutex> lock(mutex_);
    ++injectionCount_;
    lastInjectionPage_ = std::string(toString(page));
    if (page == PageKind::Main && mainUrl_.empty()) {
        mainUrl_ = std::string(url);
    }
}

nlohmann::json ProbeTracker::toJson() const {
    std::lock_guard<std::mutex> lock(mutex_);
    return {
        {"mainUrl", mainUrl_},
        {"hybridAppChunkUrl", hybridAppChunkUrl_},
        {"lastInjectionPage", lastInjectionPage_},
        {"observedCount", observedCount_},
        {"injectionCount", injectionCount_}
    };
}

} // namespace tassel
