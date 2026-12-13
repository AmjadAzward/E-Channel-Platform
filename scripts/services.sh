#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
root=$PWD
mkdir -p .local
for home in "$root"/.local/*/Contents/Home; do
  if [ -x "$home/bin/java" ]; then export JAVA_HOME="$home"; fi
done
export PATH="${JAVA_HOME:-/usr}/bin:$PATH"
pids=()
shutdown() {
  for pid in "${pids[@]}"; do kill "$pid" 2>/dev/null || true; done
}
trap shutdown EXIT
trap 'exit 0' INT TERM
start_service() {
  port=$1
  cd "E Channel Platform/$2"
  exec java -Xmx256m -jar target/*.jar --server.address=127.0.0.1 \
    "--spring.datasource.url=jdbc:h2:file:$root/.local/db-$port;MODE=MySQL" \
    --spring.datasource.username=sa --spring.datasource.password= \
    --spring.jpa.hibernate.ddl-auto=update
}
for entry in "8083:doctors (2)/doctors/doctors" "8084:demo (3)/demo/demo" "8085:Appointments/Appointments/Appointments" "8081:Appointments/Appointments/Appointments/demo"; do
  port=${entry%%:*}
  (cd "E Channel Platform/${entry#*:}" && sh ./mvnw -B -ntp -DskipTests package) >".local/$port.build.log" 2>&1 || {
    tail -30 ".local/$port.build.log" >&2
    exit 1
  }
  start_service "$port" "${entry#*:}" >".local/$port.log" 2>&1 &
  pids+=("$!")
  echo $! >".local/$port.pid"
done
wait
