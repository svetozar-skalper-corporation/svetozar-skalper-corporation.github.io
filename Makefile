.PHONY: serve check test

.DEFAULT_GOAL := check

serve:
	python3 -m http.server 8000 --bind 127.0.0.1

check:
	python3 scripts/verify_site.py
	python3 -m unittest discover -s tests

test:
	python3 -m unittest discover -s tests
