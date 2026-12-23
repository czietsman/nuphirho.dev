variable "cloudflare_api_token" {
  description = "Cloudflare API token for nuphirho.dev: edits DNS records, redirect rules, WAF and email routing on the zone, and Pages projects and Workers KV on the account"
  type        = string
  sensitive   = true
}

variable "cloudflare_account_id" {
  description = "Cloudflare account ID (required for Pages and KV resources)"
  type        = string
  sensitive   = true
}

variable "email_routing_privacy_destination" {
  description = "Destination address for the privacy@nuphirho.dev email routing rule"
  type        = string
  sensitive   = true
}

variable "email_routing_contact_destination" {
  description = "Destination address for the contact@nuphirho.dev email routing rule"
  type        = string
  sensitive   = true
}

variable "email_routing_security_destination" {
  description = "Destination address for the security@nuphirho.dev email routing rule. Use a Gmail plus address of the form <gmail-local-part>+<site>-<alias>@gmail.com, where <site> is the site name without its top-level domain (here nuphirho) and <alias> is the mailbox name (here security)."
  type        = string
  sensitive   = true
}

variable "email_routing_youtube_destination" {
  description = "Destination address that the youtube@nuphirho.dev email routing rule forwards to"
  type        = string
  sensitive   = true
}

variable "email_routing_github_destination" {
  description = "Destination address for the github@nuphirho.dev email routing rule"
  type        = string
  sensitive   = true
}
