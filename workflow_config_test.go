package main

import (
	"os"
	"strings"
	"testing"
)

func TestWorkflowActionPins(t *testing.T) {
	t.Parallel()

	checkContains(t, ".github/workflows/validate-pr.yml", []string{
		"actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1",
		"actions/setup-go@d8cbb8045d7f43706b9177cceb36c1f91a6644d5 # v7.1.0",
		"cache: true",
		"cache-dependency-path: go.sum",
	})

	checkContains(t, ".github/workflows/terraform.yml", []string{
		"actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1",
		"actions/github-script@3a2844b7e9c422d3c10d287c895573f7108da1b3 # v9.0.0",
	})
}

func TestOnlyFirstPartyBlogIsPublished(t *testing.T) {
	t.Parallel()

	if _, err := os.Stat(".github/workflows/publish.yml"); !os.IsNotExist(err) {
		t.Fatalf("external publishing workflow still exists")
	}

	checkContains(t, ".github/workflows/blog.yml", []string{
		"paths:\n      - 'posts/**'\n      - 'blog/**'",
		"schedule:\n    - cron: '0 5 * * *'",
		"pages deploy .svelte-kit/cloudflare --project-name=nuphirho-blog",
	})
}

func TestBlogDeploymentReportsStatusToTelegram(t *testing.T) {
	t.Parallel()

	checkContains(t, ".github/workflows/blog.yml", []string{
		"name: Build notification tool",
		"go build -o notify ./cmd/notify/",
		"go build -o deploy-summary ./cmd/deploy-summary/",
		"if: always() && github.event_name != 'pull_request'",
		"TELEGRAM_BOT_TOKEN: ${{ secrets.TELEGRAM_BOT_TOKEN }}",
		"TELEGRAM_CHAT_ID: ${{ secrets.TELEGRAM_CHAT_ID }}",
		"DEPLOY_STATUS: ${{ job.status }}",
		"./notify \"$(./deploy-summary -status \"${DEPLOY_STATUS}\" -run-url \"${RUN_URL}\" posts)\"",
	})
}

func TestTerraformWorkflowCommentsRealPlanOutput(t *testing.T) {
	t.Parallel()

	content := readFile(t, ".github/workflows/terraform.yml")

	if strings.Contains(content, "steps.plan.outputs.stdout") || strings.Contains(content, "steps.plan.outputs.stderr") {
		t.Fatalf("terraform workflow still references non-existent stdout/stderr outputs")
	}

	required := []string{
		"tee plan.txt",
		"echo \"exit_code=$exit_code\" >> \"$GITHUB_OUTPUT\"",
		"const plan = fs.readFileSync('terraform/plan.txt', 'utf8');",
		"steps.plan.outputs.exit_code",
	}
	for _, fragment := range required {
		if !strings.Contains(content, fragment) {
			t.Fatalf("terraform workflow missing %q", fragment)
		}
	}
}

func TestReadmeDescribesFirstPartyPublishing(t *testing.T) {
	t.Parallel()

	content := readFile(t, "README.md")

	for _, externalPlatform := range []string{"Hashnode", "Dev.to", "cross-post"} {
		if strings.Contains(content, externalPlatform) {
			t.Fatalf("README still refers to external publishing platform %q", externalPlatform)
		}
	}

	if !strings.Contains(content, "Posts with `draft: true` in the front matter are excluded from the blog build.") {
		t.Fatalf("README does not describe draft posts as excluded from the blog build")
	}
}

func TestValidateWorkflowRunsMutationTesting(t *testing.T) {
	t.Parallel()

	content := readFile(t, ".github/workflows/validate-pr.yml")

	required := []string{
		"go install github.com/avito-tech/go-mutesting/cmd/go-mutesting@v0.0.0-20251226130216-48d0401f00fb",
		"$(go env GOPATH)/bin/go-mutesting --exec-timeout=20 ./internal/frontmatter",
	}
	for _, fragment := range required {
		if !strings.Contains(content, fragment) {
			t.Fatalf("validate workflow missing %q", fragment)
		}
	}
}

func TestReadmeDocumentsMutationTestingInValidation(t *testing.T) {
	t.Parallel()

	content := readFile(t, "README.md")

	if !strings.Contains(content, "PR validation also runs mutation testing against `internal/frontmatter`.") {
		t.Fatalf("README does not document PR mutation testing")
	}
}

func TestGoVersionSupportsPinnedMutationTool(t *testing.T) {
	t.Parallel()

	content := readFile(t, "go.mod")

	if !strings.Contains(content, "go 1.27.4") {
		t.Fatalf("go.mod does not declare the minimum Go version required for the pinned mutation tool")
	}
}

func checkContains(t *testing.T, path string, fragments []string) {
	t.Helper()

	content := readFile(t, path)
	for _, fragment := range fragments {
		if !strings.Contains(content, fragment) {
			t.Fatalf("%s missing %q", path, fragment)
		}
	}
}

func readFile(t *testing.T, path string) string {
	t.Helper()

	content, err := os.ReadFile(path)
	if err != nil {
		t.Fatalf("read %s: %v", path, err)
	}
	return string(content)
}

func TestBlogWorkflowRunsUnitTestsBeforeBuilding(t *testing.T) {
	t.Parallel()

	content := readFile(t, ".github/workflows/blog.yml")
	checkOrder(t, ".github/workflows/blog.yml", content, []string{
		"run: npm ci",
		"- name: Test\n        run: npm test\n        working-directory: blog",
		"run: npm run build",
	})
}

func TestBlogPreviewDeploySkipsDependabot(t *testing.T) {
	t.Parallel()

	checkContains(t, ".github/workflows/blog.yml", []string{
		"- name: Deploy to Cloudflare Pages\n        if: github.actor != 'dependabot[bot]'",
	})
}

func TestMainSiteWorkflowValidatesPullRequests(t *testing.T) {
	t.Parallel()

	content := readFile(t, ".github/workflows/main-site.yml")
	checkContains(t, ".github/workflows/main-site.yml", []string{
		"pull_request:\n    branches: [main]\n    paths: ['main-site/**']",
		"- name: Deploy to Cloudflare Pages\n        if: github.event_name != 'pull_request'",
	})
	checkOrder(t, ".github/workflows/main-site.yml", content, []string{
		"run: npm ci",
		"- name: Test\n        run: npm test\n        working-directory: main-site",
		"run: npm run build",
		"- name: Deploy to Cloudflare Pages",
	})
}

func TestTerraformPlanCommentRequiresAPlan(t *testing.T) {
	t.Parallel()

	checkContains(t, ".github/workflows/terraform.yml", []string{
		"- name: Comment PR with plan\n        if: github.event_name == 'pull_request' && always() && steps.plan.outcome == 'success'",
	})
}

func checkOrder(t *testing.T, path, content string, fragments []string) {
	t.Helper()

	last := -1
	for _, fragment := range fragments {
		i := strings.Index(content, fragment)
		if i < 0 {
			t.Fatalf("%s missing %q", path, fragment)
		}
		if i < last {
			t.Fatalf("%s has %q out of order", path, fragment)
		}
		last = i
	}
}

func TestTerraformWorkflowPassesEveryEmailRoutingDestination(t *testing.T) {
	checkContains(t, ".github/workflows/terraform.yml", []string{
		"TF_VAR_email_routing_privacy_destination: ${{ secrets.EMAIL_ROUTING_PRIVACY_DESTINATION }}",
		"TF_VAR_email_routing_contact_destination: ${{ secrets.EMAIL_ROUTING_CONTACT_DESTINATION }}",
		"TF_VAR_email_routing_security_destination: ${{ secrets.EMAIL_ROUTING_SECURITY_DESTINATION }}",
	})
}
