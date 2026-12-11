.PHONY: up down stop start fclean
up:
	docker compose up --build
down:
	docker compose down -v

stop:
	docker compose stop
start:
	docker compose start
fclean:
	docker compose down -v --rmi all --remove-orphans
