"""Export FastAPI's documented operations without starting the service."""

import csv
import sys

from app.main import app


def main() -> None:
    schema = app.openapi()
    writer = csv.writer(sys.stdout, lineterminator="\n")
    writer.writerow(("method", "path", "operation_id", "tags"))
    for path, methods in sorted(schema["paths"].items()):
        for method, operation in sorted(methods.items()):
            if method not in {
                "get",
                "post",
                "put",
                "patch",
                "delete",
                "head",
                "options",
                "trace",
            }:
                continue
            writer.writerow(
                (
                    method.upper(),
                    path,
                    operation["operationId"],
                    ", ".join(operation.get("tags", [])),
                )
            )


if __name__ == "__main__":
    main()
