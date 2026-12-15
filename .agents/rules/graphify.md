---
trigger: always_on
description: Toujours utiliser la CLI Graphify (graphify-out/) avant toute recherche de code, de fichier ou opération d'exploration coûteuse, et mettre à jour le graphe après chaque commit.
---

## graphify

Ce projet dispose d'un graphe de connaissances Graphify dans `graphify-out/` (`graphify-out/graph.json`, généré en local via AST, sans coût LLM). On utilise la CLI `graphify` (pas de serveur MCP actif pour le moment).

### Règles obligatoires (recherche de code / fichiers / exploration)

1. **Toujours consulter Graphify en premier** : dès que `graphify-out/graph.json` existe, toute recherche de code, de symbole, de dépendances, d'architecture ou de section de documentation doit passer par la CLI `graphify` **avant** d'utiliser `rg`/`grep`, une recherche brute de fichiers (`Get-ChildItem -Recurse`, `find`) ou une lecture complète de fichiers.
2. **Recherches structurelles précises (CLI terse `file:line`)** :
   - Définition d'un symbole : `graphify def NAME`
   - Appelants / appelés / impact : `graphify callers NAME` / `graphify callees NAME` (`--depth 3` pour remonter plus loin). `callers` vérifie déjà avec `rg` : ne pas re-greper pour confirmer.
   - Chaîne d'appels entre deux symboles : `graphify chain FROM TO`
   - Importeurs d'un fichier : `graphify importers FILE`
   - Tests associés : `graphify tests NAME`
   - Plan/structure d'un fichier sans le lire en entier : `graphify outline FILE`
3. **Questions transverses & architecture (CLI)** :
   - Fonctionnalité multi-fichiers : `graphify query "<question>" --budget 1500`
   - Chemin entre deux concepts : `graphify path "<A>" "<B>"`
   - Explication d'un concept / nœud : `graphify explain "<concept>"`
   - Documentation Markdown : `graphify section "<heading>"` pour lire uniquement la section ciblée sans ouvrir tout le `.md`.
4. **Lecture ciblée uniquement après localisation** : n'ouvrir les fichiers avec `read_file` que sur les plages de lignes (`StartLine` / `EndLine`) retournées par Graphify. Ne lire `graphify-out/GRAPH_REPORT.md` que pour une revue d'architecture globale ou si `query`/`path`/`explain` ne suffisent pas. Si `graphify-out/wiki/index.md` existe, le parcourir au lieu des fichiers bruts.
5. **Fallback limité** : n'utiliser `rg`/`grep` ou la lecture brute que pour ce que Graphify n'indexe pas (ex. chaînes littérales exactes, styles `.scss`, fichiers `.sql` sans `tree_sitter_sql`) ou si le graphe ne retourne aucun résultat.
6. **Mise à jour obligatoire après modifications et après tout commit** :
   - Après toute modification de fichiers de code dans une session **et systématiquement après tout `git commit`**, exécuter `graphify update .` (AST uniquement, sans appel LLM ni coût API) pour garder `graphify-out/graph.json` synchronisé (utiliser `--force` si du code a été supprimé).
