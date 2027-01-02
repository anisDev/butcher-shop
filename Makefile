# Commandes de production. Lancer « make » pour voir la liste.
# L'adresse de Neon est demandée sans être affichée, et n'est enregistrée nulle part.

SHELL := /bin/bash
.DEFAULT_GOAL := help
.PHONY: help migrate-prod seed-prod admin-prod

# Une adresse vide est refusée, pour ne jamais utiliser une autre base par erreur.
ask_database_url = printf 'Adresse Neon (non affichée) : ' && read -rs DATABASE_URL && echo \
	&& { [[ -n "$$DATABASE_URL" ]] || { echo 'Adresse vide : rien n’a été fait.'; exit 1; }; } \
	&& export DATABASE_URL

help: ## Affiche cette liste
	@grep -hE '^[a-z-]+:.*## ' $(MAKEFILE_LIST) | awk -F ':.*## ' '{ printf "make %-14s %s\n", $$1, $$2 }'

migrate-prod: ## Applique à la base de production les migrations de la branche actuelle
	@echo "Branche : $$(git branch --show-current)"
	@$(ask_database_url) && cd server && npm run -s db:migrate -- --no-advance-ref

seed-prod: ## Ajoute les données d'exemple en production, si le catalogue est vide
	@$(ask_database_url) && cd server && npm run -s db:seed

admin-prod: ## Crée un administrateur en production
	@$(ask_database_url) && cd server && npm run -s admin:create
