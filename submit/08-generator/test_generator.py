"""Pseudocode (Python-like) — AI-driven API test generator cho EShop.

Day la mo ta THIET KE, khong can chay. Sinh vien tu ve diagram tuong ung (HW §11).
"""


def generate_api_tests(spec, sut_context):
    # ---- 1. Parse & map requirements ----
    endpoints = parse_spec(spec)                       # endpoint, method, params, schema
    for ep in endpoints:
        ep.requirements = map_fr_sec(ep, sut_context)  # FR-05/10/14, SEC-01..07
        ep.code_hints = diff_spec_vs_impl(ep)          # ghi chu, CHUA ket luan bug

    # ---- 2. Sinh case theo ky thuat ----
    cases = []
    for ep in endpoints:
        cases += ep_partition(ep)                      # EP tren moi param
        cases += boundary_values(ep)                   # BVA (0/1/255/256, overflow)
        if ep.has_decision_rules():
            cases += decision_table(ep)                # FR-09 / authorization matrix
        if ep.has_state_machine():
            cases += state_transitions(ep)             # FR-10 T1..T12 + self/multi-hop
        cases += security_cases(ep)                    # SEC-01..07 + SQLi/IDOR/role/XSS
        cases += schema_cases(ep)                      # status + shape + type

        while count(cases, ep) < 35:                   # quota bat buoc
            cases += more_partitions(ep)

    # ---- 3. Assertion that (khong placeholder) ----
    for c in cases:
        c.assert = build_assertions(c)                 # status/bodyType/exactItems/fields/...

    # ---- 4. Audit trail ----
    label = audit_labels(cases)                        # VALID / INVALID / INCOMPLETE
    for c in cases:
        c.human_label = ""                             # VALID* bo sung boi human

    # ---- 5. Human-in-the-loop (bat buoc) ----
    confirm = human_review(cases, label)               # GATE #1
    while not confirm.approved:
        cases = revise(cases, confirm.feedback)        # sua toan dien, ghi change-log
        confirm = human_review(cases, label)

    # ---- 6. Extend ----
    for ep in endpoints:
        cases += extend_cases(ep, n=5, focus=["security", "state"])
        # Human bo sung them 16 case (AI bo_sot: IDOR+XSS, SQL leak, wildcard, orphan)

    # ---- 7. Emit artifacts ----
    return emit(cases)                                 # Excel, Postman, Newman, CI/CD, bugs


def build_assertions(c):
    """Chuyen expectedResponse -> pm.test that (khong de <string>/<number>)."""
    a = {"status": c.expected_status}
    if c.expects_array:
        a["bodyType"] = "array"
        a["exactItems"] = c.expected_item_count
    a["fields"] = {k: infer_type(v) for k, v in c.expected_response.items()}
    return a
