# Website migration preservation audit

> The benchmark notes, raw evidence and test scripts this page refers to were
> removed on 2027-01-01. They remain in git history at commit `745e1fe`, under
> `docs/migration/`.

-   **Status:** Findings delivered; contact account verification open
-   **Priority:** High
-   **Type:** Investigation and migration requirements
-   **Created:** 2026-10-04
-   **Website:** anupdhakal.com
-   **New website directory:** `beta/`
-   **Test host:** beta.anupdhakal.com
-   **Final host:** anupdhakal.com
-   **Findings artifact:** `docs/migration/migration-audit.md`
-   **Framework decision:** Eleventy Excellent, stock template first. Decided
    2027-01-01 after the starter audit.
-   **Implementation:** Started 2027-01-01. Tracked in the
    [stock template plan](stock-excellent-plan.md), not in this ticket.
-   **Rendering decision:** SSG is mandatory for the replacement website.
-   **Hosting decision:** Cloudflare Pages, with portable static output.
    Decided 2027-01-01. Not deployed yet.

## Objective

Identify and explain everything in the current website setup that contributes to
fast delivery, efficient browser loading, semantic correctness, and search
discoverability. Produce evidence-backed requirements that can guide a framework
migration without silently losing existing benefits.

The owner reports that the website appears second in Google results for their
name. Preserving search visibility matters, but this audit must distinguish
observable technical signals from assumptions about ranking. It cannot establish
that any individual plugin caused that position or guarantee an unchanged
ranking after migration.

## Repository layout and launch sequence

The existing website stays in its current repository locations. The replacement
website will live inside `beta/`. This ticket and the audit findings started
there and moved to `docs/migration/` on 2027-01-01.
Its application source, content and assets, dependency manifests, and build
configuration must be contained there so development does not require
restructuring the existing application.

The replacement will first be tested at `beta.anupdhakal.com`. After validation,
the same replacement project will be promoted to `anupdhakal.com`. The directory
name does not determine the final hostname; the launch requirements must account
for host-specific settings. Creating the folder and moving this ticket does not
configure either domain or deploy a website.

## Locked architecture decisions

These decisions apply to the replacement website; the audit must still document
how the existing website actually works.

-   **Static generation:** All website pages must be generated at build time and
    delivered as static HTML and assets. Responsive image variants and other
    required optimized assets must also be generated at build time and included
    in the static output. Serving pages or their required images must not
    require SSR, request-time generation, or an application server. Browser
    JavaScript is allowed where useful; important page content must remain
    present in generated HTML.
-   **Publishing workflow:** Updating content or publishing a post must be
    followed by a repeatable build that produces a complete deployable static
    site. Full or incremental builds are acceptable; the owner has no preference
    between them.
-   **Hosting portability:** The static website must not depend on Netlify or a
    proprietary hosting runtime. Hosting-specific deployment configuration may
    vary, but changing static hosts must not require rewriting the application
    or changing its content.
-   **Contact exception:** Contact submission processing may use a separate
    serverless function or equivalent endpoint if needed. This is the only
    planned application backend exception. The static website must be deployable
    independently of that endpoint, whose address must be configurable.
    Submission collection or delivery details remain undecided.
-   **Human verification:** Contact submissions must undergo human verification,
    with verification enforced by the receiving service before acceptance,
    storage, or delivery. A browser-only check is insufficient. Verification and
    form processing must have explicit, replaceable provider boundaries.
-   **Global delivery:** Hosting must support globally distributed delivery of
    the static website, with appropriate caching. The contact service is
    evaluated separately; this decision does not require globally replicated
    submission storage.
-   **Vendor preference:** Vendor independence is the goal. Cloudflare is
    preferred where platform coupling is unavoidable or a provider must be
    selected; any coupling must be isolated and documented. GitHub Pages and
    Cloudflare are hosting candidates, not final selections.

The owner reports that the existing contact form is handled through Netlify and
that domain registration has moved from GoDaddy to Cloudflare. Confirm the
current contact behavior during the audit; these statements are context, not
verified repository findings. Domain registration does not settle the hosting,
contact backend, or human-verification provider decisions.

## Review gate and working checklist

-   [x] Create this requirement-based work ticket in the current worktree.
-   [x] Create `beta/` for the replacement website and relocate this ticket
        there. The ticket later moved to `docs/migration/`.
-   [x] Obtain review and approval of this detailed ticket before starting the
        audit.
-   [x] Maintain the findings artifact and update this checklist as work
        progresses.
-   [ ] Complete the requirements below, recording evidence and unresolved
        constraints.
-   [x] Deliver the findings and migration acceptance checklist for review.

The owner approved starting the audit and delegated routine decisions on
2026-10-04. Checkboxes represent documented outcomes, not merely attempted
investigation. A requirement that does not apply may be checked only with an
evidence-backed explanation. If a requirement is blocked or cannot be verified,
leave it open and record the reason, available evidence, and what would resolve
it. Delivering a partial report does not make these requirements complete.

## Requirements

### 1. Complete setup and plugin inventory

-   [x] Document the current framework, package manager, relevant runtime and
        toolchain versions, build entry points, and deployment target,
        distinguishing declared versions from resolved versions where available.
-   [x] Inventory every configured plugin and integration, including built-in
        framework behavior and relevant transitive dependencies that affect
        compilation, generated output, performance, semantics, or
        discoverability.
-   [x] Explain each item's purpose, activation conditions, explicit settings,
        consequential defaults, execution stage, and relationship to other parts
        of the setup.
-   [x] Distinguish active behavior from installed but unused packages, inactive
        configuration, duplicated responsibilities, and obsolete or ineffective
        optimizations.
-   [x] Account for content sources, page types, route generation, static
        assets, and third-party services that influence the delivered website.
-   [ ] Document the existing contact form's submission flow, human-verification
        or spam controls, collection or delivery behavior, and Netlify
        dependencies, distinguishing configured behavior from verified behavior.

**Acceptance:** Each relevant setup component has a documented role and evidence
reference. Inventory coverage and remaining unknowns are explicit.

### 2. Compilation and delivery model

-   [x] Explain how source content and application code become deployable pages
        and assets, including transformations and page creation.
-   [x] Identify what happens during the build, at request time, and in the
        browser, including static rendering, hydration, and client-side
        navigation where present.
-   [x] Explain how HTML, CSS, JavaScript, images, fonts, route data, and
        metadata are generated, associated with pages, and published.
-   [x] Document differences between development behavior, production build
        output, and deployed behavior that matter to migration.
-   [x] Record prerequisites and reproducibility limits, including unavailable
        content, build services, or environment-dependent behavior.

**Acceptance:** The findings provide a coherent build-and-delivery flow, tied to
actual configuration and generated artifacts where available.

### 3. Image behavior and browser selection

-   [x] Trace at least one actual image from its source through generated
        variants to delivered HTML; cover each distinct image pipeline used by
        the website.
-   [x] Document generated widths, resolutions, formats, quality or compression
        settings, transformations, and any differences between image roles or
        page types.
-   [x] Explain the resulting `picture`, `source`, `img`, `srcset`, and `sizes`
        behavior where applicable, including how viewport width, device pixel
        ratio, and supported formats affect browser selection.
-   [x] Verify representative browser-selected image resources at small and
        large viewport widths and more than one device pixel ratio. Record
        selection conditions, selected variants, and loading behavior; document
        any limits on browser verification.
-   [x] Account for placeholders, loading transitions, lazy loading, eager
        loading, fetch priority, preloading, and decoding behavior where
        present.
-   [x] Document intrinsic dimensions, reserved layout space, alternative text,
        and fallback behavior, explaining their performance and semantic
        consequences.
-   [x] State the user-visible and browser-visible behavior a replacement image
        pipeline must preserve, independent of a particular plugin or framework.

**Acceptance:** A concrete source-to-output example explains the responsive
image mechanism described by the owner. Generated markup and observed browser
selection are distinguished. Each observed image benefit has a migration
requirement.

### 4. Resource loading and performance

-   [x] Identify how JavaScript size and execution are controlled, including
        splitting, route-specific loading, unused-code removal, and hydration
        cost where applicable.
-   [x] Identify how styles reach the browser, including critical styles,
        render-blocking resources, generated CSS size, and unused-style handling
        where applicable.
-   [x] Document font selection, delivery, subsetting, loading hints, fallback
        behavior, and effects on rendering and layout where present.
-   [x] Explain resource scheduling, including preload, prefetch, preconnect,
        browser caching, navigation behavior, and third-party loading where
        present.
-   [x] Document deployed compression, cache policies, asset naming, CDN
        behavior, and service workers where observable; distinguish hosting
        behavior from repository configuration.
-   [x] Connect each meaningful optimization to its intended benefit and
        evidence of its effective behavior. Record costs or competing effects
        where relevant.

**Acceptance:** The report explains how resources are generated, requested,
prioritized, reused, and executed. A setting alone is not treated as proof of a
measured benefit.

### 5. Semantic correctness and search discoverability

-   [x] Document page titles, descriptions, canonical URLs, structured data,
        social metadata, document language, character encoding, viewport
        metadata, and how these vary by page type.
-   [x] Account for semantic landmarks, heading structure, meaningful links,
        image semantics, and important content available in initial HTML or with
        JavaScript disabled.
-   [x] Establish a content and identity baseline, including page purpose, main
        content, visible name and biography, authorship, relevant dates, profile
        links, and identity relationships in structured data where present.
-   [x] Document public URLs, canonical host and protocol, trailing-slash
        behavior, redirects, status codes, not-found behavior, existing fragment
        identifiers, and consistency between internal links, canonical URLs, and
        sitemap entries.
-   [x] Account for robots directives, sitemap generation, feeds or other
        machine-readable outputs where present, indexing controls, and any
        content or route behavior affecting crawlability.
-   [x] Separate technical search signals, semantic benefits, performance
        benefits, and ranking hypotheses. Identify external factors that
        repository evidence cannot establish.

**Acceptance:** The migration requirements preserve observable indexing and
semantic behavior. Ranking claims retain their source and uncertainty.

### 6. Verification and evidence quality

-   [x] Establish the source revision, working-tree changes, resolved dependency
        context, build conditions, and observation dates used for the audit so
        future readers can interpret the findings.
-   [x] Treat repository output and the deployed website as separate baselines
        until their correspondence is established. Record observed differences
        and unknown deployment provenance; do not attribute live behavior to
        local configuration without evidence.
-   [x] Inspect a production build where feasible and document whether it was
        reproduced successfully, with meaningful limits or failures.
-   [x] Select representative pages covering the homepage and distinct content,
        layout, navigation, and image behavior; explain coverage and exceptions.
-   [x] Compare generated output with the deployed website where accessible,
        including HTML, assets, network loading, and response headers relevant
        to the requirements.
-   [x] Record a reproducible performance baseline for representative mobile and
        desktop conditions, including resource sizes, request counts, and
        available loading, layout stability, and responsiveness measurements.
        Distinguish emitted file sizes from transferred bytes; document cache
        state, first load versus subsequent navigation, viewport, device pixel
        ratio, network and CPU conditions, and run variability where relevant.
        Record unavailable measurements explicitly; distinguish local lab
        results from field data and search results.
-   [x] Attach source file and line references, output examples, upstream
        references, or observations to consequential claims. Label claims as
        verified, configured, inferred, or unverified.

**Acceptance:** Another developer can follow the evidence. Unknowns remain
visible; unsuccessful checks do not become confirmed findings.

Evidence labels apply to individual claims:

-   **Verified:** Directly established from source or dependency records for
    repository facts, or from generated output, deployed responses, or browser
    behavior for delivery claims. Evidence and observation conditions are
    recorded; source evidence alone does not verify effective deployed behavior.
-   **Configured:** Declared in configuration, but the resulting behavior has
    not been demonstrated.
-   **Inferred:** Expected from source or documentation, but not directly
    observed in this website's output or behavior.
-   **Unverified:** Evidence is insufficient to establish the claim.

A single component may have claims with different labels. For example, generated
responsive markup may be verified while browser resource selection remains
unverified.

### 7. Framework-independent migration requirements

-   [x] Translate each existing behavior worth retaining into a requirement with
        its reason, evidence, priority, and an observable acceptance check.
-   [x] Distinguish must-preserve behavior from optional benefits, incidental
        implementation details, and behavior that requires further validation.
-   [x] Identify dependencies between requirements and likely migration
        regressions, especially images, loading order, hydration, fonts,
        metadata, URLs, and cache behavior.
-   [x] Define a representative before-and-after comparison checklist covering
        content and identity continuity, URL and fragment preservation, semantic
        and discoverability parity, and performance measurements.
-   [x] Give acceptance checks explicit pass/fail criteria. Identify behavior
        requiring exact continuity and benefits that an equivalent or better
        implementation can preserve. Base performance comparisons on matching
        measurement conditions; propose tolerances with their rationale and flag
        any awaiting agreement.
-   [x] Document existing defects separately from benefits worth preserving.
        Requirements must not silently mandate carrying known defects into the
        replacement; flag any resulting behavior change for a migration
        decision.
-   [x] Define repository and build isolation requirements: the replacement is
        contained in `beta/`, while the existing website's source, dependency
        manifests, lockfiles, and build configuration remain in their current
        locations and unchanged by replacement development.
-   [x] Specify SSG acceptance checks: all public pages, essential content, and
        required assets exist after the build and can be served by an ordinary
        static host without a page-rendering runtime. Any dynamic contact
        endpoint remains separate.
-   [x] Define the content publishing contract, including the build inputs,
        generated output, and deployment handoff. Both full and incremental
        builds are acceptable if the result is a complete, consistent static
        deployment.
-   [x] Define hosting portability checks for the static output and document
        host-specific needs such as redirects, headers, custom domains, cache
        policies, and deployment paths. Identify the requirements for globally
        distributed delivery and any differences between candidate hosts.
-   [x] Define a provider-independent contact contract, including the
        configurable endpoint, beta and main-domain hostname or origin settings,
        server-side human verification, validation, acceptance and failure
        behavior, and the eventual collection or delivery destination. Contact
        or verification service failures must leave static pages usable and
        provide a clear retryable form error. Isolate platform adapters and
        document any unavoidable coupling; prefer Cloudflare if coupling is
        necessary.
-   [x] Document future contact acceptance checks requiring that submissions
        without successful server-side human verification cannot be accepted,
        stored, or delivered, including attempts that bypass the page's browser
        code and cases where verification is unavailable. These checks are
        migration requirements, not audit-time implementation work or
        authorization to send submissions to the existing live form.
-   [x] Define beta-host validation requirements, including representative page
        coverage and performance comparisons with the existing main-domain site.
        Identify hosting differences that could affect those comparisons.
-   [x] Define separate beta and production policies for indexing, canonical
        URLs, structured data, sitemaps, feeds, and absolute resource URLs.
        Require explicit non-indexing settings for beta during testing while
        retaining the existing main site's indexing behavior; production
        promotion must restore the intended production indexing policy and must
        not retain beta-only restrictions or unintended beta URLs.
-   [x] Define promotion and post-launch acceptance requirements for serving the
        replacement at the main domain, preserving public URLs and content
        identity, validating caching and service-worker behavior where relevant,
        and retaining the ability to restore the existing deployment.
-   [x] Assess Astro as a candidate against the documented requirements and
        locked architecture decisions, identifying supported behavior,
        replacement responsibilities, and open questions without selecting a
        framework or hosting provider.

**Acceptance:** The requirements can be applied to Astro or another framework
while enforcing SSG, static hosting portability, the isolated contact exception,
human verification, and global static delivery. They describe required outcomes
rather than prescribing the current plugin stack.

### 8. Useful, maintained findings artifact

-   [x] Keep `docs/migration/migration-audit.md` current during the investigation,
        including coverage, evidence, discoveries, and unresolved questions.
-   [x] Include the setup and plugin inventory, build flow, image example,
        resource loading findings, semantic and search findings, contact
        behavior, verification results, and migration requirements tied to the
        locked architecture decisions.
-   [x] Make the connection between current behavior and migration requirements
        easy to follow; preserve relevant configuration details without exposing
        secrets.
-   [x] Record limitations and decisions needed from the owner, including any
        requirement that could not be verified.

**Acceptance:** The artifact is sufficient for a developer unfamiliar with this
conversation to understand the current website's benefits and evaluate a
proposed replacement.

## Delivered audit and remaining verification

The findings are in [migration-audit.md](migration-audit.md), with the complete
configured-plugin inventory, cold and cached build results, two responsive-image
traces, 21 baseline browser observations plus eight targeted image observations,
resource/cache analysis, content and URL baseline, defects, and 26 migration
requirements. Evidence is retained in `audit-evidence/`; reproduction guidance
is in `audit-tools/README.md`.

### Critical review outcome

Review evidence supplements the original
captures. The report now separates navigation and request timing, corrects the
viewport transfer breakdown and distinguishes browser records from downloads.
Fresh GETs confirmed 37 article TOC links and five processed full-size image
targets. The launch checklist covers all 41 heading fragments, accurate
Typography attribution and preservation of nine SSH examples masked by the CDN
without JavaScript. Build and browser results come from the original captures.
Implementation checks remain in the report.

### Starter comparison

-   [x] Inspect Nano, Cactus and Excellent against M01–M26. Build all three with
        legacy article bodies and About. Preserve
        generated HTML evidence.

-   [x] Run a local browser comparison against the
        current Gatsby revision using existing content. Keep production
        acceptance separate.

-   [x] Optimize both temporary builds and
        rerun matched Chrome measurements.
        Excellent’s narrow LEMP shift fell to zero in the fixture. Verify again
        with final typography.

The recommendation was provisional at delivery. The owner chose Excellent on
2027-01-01. Both starters still exceed the proposed
narrow repeat-home regression tolerance. Check final caches, real navigation and
production content before sign-off.

### Open verification

The open contact requirement is partially documented: source and live markup
establish the Netlify form declaration, honeypot, fields and action. Actual
receipt, notification destination, account settings and end-to-end delivery
cannot be verified from this repository or read-only page inspection. No
submission was sent. Owner-provided account evidence or separately authorized
controlled testing would resolve it. Other documented limits include deployed
commit provenance, field INP/ranking data, unavailable third-party downloads,
and global edge measurements; these are explicitly recorded, not treated as
verified results.

The requirement to complete every item remains open because that account-only
contact verification is unresolved. This is delivery of the audit findings, not
an assertion that the full definition of done has been met. The implementation
and launch checklist in the report is intentionally unchecked; no replacement
had been implemented or deployed when the audit was delivered. Implementation
began on 2027-01-01 under the [stock template plan](stock-excellent-plan.md).

## Work order

1. Review and approve this ticket.
2. Establish setup coverage and build flow.
3. Trace image handling and resource loading.
4. Audit semantics and search discoverability.
5. Verify output and deployed behavior; refine earlier findings.
6. Derive migration requirements and assess Astro compatibility.
7. Deliver the completed artifact and remaining decisions for review.

Evidence gathering may overlap these stages. The checklist remains the source of
completion status.

## Scope boundaries

This section describes the audit's scope. The owner has since authorized the
migration itself, choosing the framework on 2027-01-01.

The folder setup and ticket relocation are authorized now. The audit scope
covers investigation, relevant documentation research, local build verification,
and local Markdown artifacts. The target layout and beta-to-main launch sequence
are requirements for later migration work; this ticket does not authorize
implementing the migration, choosing the final framework, changing website
behavior, configuring domains, or deploying changes. Build attempts must
preserve existing source and dependency lockfiles; changes needed to repair the
existing application should be documented for separate consideration.

## Definition of done

The audit is complete when applicable requirements have documented outcomes,
findings are backed by traceable evidence, and the migration acceptance
checklist covers each identified behavior worth preserving. Any blocked or
unverified requirements remain open unless the owner explicitly accepts their
documented limits as sufficient for this audit; accepted limits must remain
visible in the final report. An unknown result is never relabeled as verified to
close the ticket. The owner receives a reviewable artifact plus clear remaining
decisions. No migration implementation is required to finish this ticket.
