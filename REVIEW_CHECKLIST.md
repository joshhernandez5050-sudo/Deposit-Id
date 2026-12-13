# Deposit ID: technical review checklist

Reviewer (name, role, date): ______________________

Mark each item Correct / Change / Remove. The app text lives in `TESTS` and `NOTE` in app.js, and the decision rules in `findings()`.

## Decision rules
1. Hexane soluble -> paraffin / wax. OK as a first screen? ____
2. Xylene soluble, not hexane soluble -> asphaltene. ____
3. Fresh water soluble -> salt (labelled likely NaCl). ____
4. HCl: strong fizz, no H2S -> CaCO3. Weak or no fizz, no H2S -> FeCO3. H2S detected -> FeS (strong fizz also -> possible CaCO3). No fizz, no H2S -> "possibly iron oxide or other". ____
5. Converter soak reacts (fluffs or swells) -> CaSO4. ____
6. No change after converter -> "appears to be sand or clay". Is this too strong? ____
7. Test order and the stop rule (after Keep testing, all tests run) ____

## Wording to verify
- Before / If positive descriptions for each of the 5 tests (water appearance is marked "not source-checked").
- HCl strength (15%), converter ratio (1:1) and soak time (4 to 6 h).
- Notes on each deposit type (NOTE object), including the FeS ignition warning.
- Safety banners and the PPE checklist before the acid test.
- Is a ppm reading useful here, and should any threshold or action be shown? (none is shown now)

## Sign-off
Approved as written / Approved with changes (attach) / Not approved: ______________
