# The one rate limit rule that the Free plan allows for this domain. It guards
# the blog's visit counter, the only address that writes for anyone who asks.
# The rule cannot name a host, so it covers this path on every subdomain.
resource "cloudflare_ruleset" "rate_limit" {
  zone_id     = data.cloudflare_zone.nuphirho.id
  name        = "Rate limit"
  description = "Slow down repeated calls to the visit counter"
  kind        = "zone"
  phase       = "http_ratelimit"

  rules = [{
    ref         = "limit_visit_counter"
    description = "At most 20 visit counts in 10 seconds from one address"
    expression  = "(http.request.uri.path eq \"/api/stats\")"
    action      = "block"
    enabled     = true
    ratelimit = {
      characteristics     = ["cf.colo.id", "ip.src"]
      period              = 10
      requests_per_period = 20
      mitigation_timeout  = 10
    }
  }]
}
