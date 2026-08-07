            
import ulid  # type: ignore

def generate_id() -> str:
    return ulid.new().str
