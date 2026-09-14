import json
import asyncio
import numpy as np
from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from ..ml.fusion import FusionLayer

router = APIRouter(prefix="/ws", tags=["WebSocket"])
fusion = FusionLayer()

@router.websocket("/live-analysis/{session_id}")
async def websocket_live_analysis(websocket: WebSocket, session_id: str):
    await websocket.accept()
    elapsed_seconds = 0.0
    
    try:
        while True:
            # Receive either binary audio chunk or JSON message
            data = await websocket.receive()
            elapsed_seconds += 2.0
            
            # Synthesize or extract samples
            if "bytes" in data and data["bytes"]:
                raw_bytes = data["bytes"]
                try:
                    arr = np.frombuffer(raw_bytes, dtype=np.int16)
                    signal = arr.astype(np.float32) / 32768.0
                except Exception:
                    signal = np.sin(np.linspace(0, 50, 4000)).astype(np.float32)
            else:
                # Text or ping
                text_msg = data.get("text", "{}")
                signal = np.sin(np.linspace(0, 50, 4000)).astype(np.float32)
                
            res = fusion.process_segment(signal, 16000, "")
            
            # Send streaming analysis result
            await websocket.send_text(json.dumps({
                "type": "analysis_result",
                "timestamp": round(elapsed_seconds, 1),
                "risk_score": res["risk_score"],
                "risk_level": res["risk_level"],
                "synthetic_probability": res["synthetic_probability"],
                "indicators": res["indicators"]
            }))
            
            # If high risk, send localized suspicious segment
            if res["risk_score"] >= 65:
                await websocket.send_text(json.dumps({
                    "type": "suspicious_segment",
                    "start": round(max(0.0, elapsed_seconds - 3.0), 1),
                    "end": round(elapsed_seconds, 1),
                    "score": round(res["synthetic_probability"], 2),
                    "indicator": "Spectral Anomaly" if res["spectral_anomaly"] > 0.7 else "Prosody Flattening"
                }))
                
    except WebSocketDisconnect:
        print(f"[WebSocket] Client disconnected session: {session_id}")
    except Exception as e:
        print(f"[WebSocket] Error: {e}")
