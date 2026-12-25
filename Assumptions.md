# Assumptions

The assignment doesn't cover every case. This is what I decided for the rest.

1. **A full model name has a name and a number**, like Pulse X6. All 30 models in the catalogue have one. If the number is missing, a person checks the listing.
2. **If the brand or one of the important details is missing, a person checks the listing**, even when only one of our products would fit. The seller could have a version that we don't have.
3. **We never guess about a word we don't understand.** The LLM tries to explain it first. If it can't, a person checks the listing.
4. **We fix one-letter typos in brand and model names, but never in the model number.** "Niovra" becomes "Nivora", but X5 and X6 are different products.
5. **A fixed typo is not a contradiction.** If the title says "Niovra" and the description says "Nivora", they agree.
6. **If a new model looks almost like one of ours, a person checks it.** "Tenvio Ark A2" may be a typo of "Tenvio Arc A2".
7. **If the brand is wrong for the model, a person checks it.** We can't tell which of the two is the mistake.
8. **Only the details that matter for that type of product can cause a contradiction.** A laptop with both Wi-Fi and Bluetooth is fine.
9. **"Black" and "Midnight Black" are different colours**, because the dataset README doesn't list them as the same.
10. **"4G" means LTE.**
11. **An accessory, an empty box or a copy is not the product.** A person checks those listings.
12. **Listings are in English.**
