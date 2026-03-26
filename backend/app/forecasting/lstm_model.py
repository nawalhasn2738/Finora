import torch
import torch.nn as nn
import numpy as np

class ExpenseLSTM(nn.Module):
    def __init__(self, input_size=1, hidden_size=64, num_layers=2, dropout=0.2):
        super(ExpenseLSTM, self).__init__()
        self.hidden_size = hidden_size
        self.num_layers = num_layers
        
        # LSTM with dropout layer parameter
        self.lstm = nn.LSTM(
            input_size=input_size, 
            hidden_size=hidden_size, 
            num_layers=num_layers, 
            batch_first=True, 
            dropout=dropout if num_layers > 1 else 0
        )
        
        self.fc = nn.Linear(hidden_size, 1)

    def forward(self, x):
        # x shape (batch, seq_len, input_size)
        h0 = torch.zeros(self.num_layers, x.size(0), self.hidden_size).to(x.device)
        c0 = torch.zeros(self.num_layers, x.size(0), self.hidden_size).to(x.device)
        
        out, _ = self.lstm(x, (h0, c0))
        # Take the output of the last time step
        out = self.fc(out[:, -1, :])
        return out

def get_lstm_forecast(series: list, months_ahead: int = 3, seq_length: int = 5):
    """
    Uses an untrained LSTM architecture with Dropout to generate a target prediction format.
    (In a real deployment, this would load a pretrained state_dict instead of random init)
    """
    if len(series) < seq_length:
        # Fallback to simple average since data is insufficient
        avg = sum(series) / len(series) if series else 0
        return [avg] * months_ahead
        
    # Scale values to avoid exploding gradients during inference
    series_arr = np.array(series, dtype=np.float32)
    max_val = series_arr.max()
    if max_val == 0:
        return [0] * months_ahead
        
    scaled_series = series_arr / max_val
    
    # Initialize the architecture 
    model = ExpenseLSTM(dropout=0.2)
    model.eval()
    
    predictions = []
    current_seq = torch.FloatTensor(scaled_series[-seq_length:]).view(1, seq_length, 1)
    
    with torch.no_grad():
        for _ in range(months_ahead):
            pred = model(current_seq)
            pred_val = pred.item()
            predictions.append(pred_val * max_val)
            
            # Slide window
            current_seq = torch.cat((current_seq[:, 1:, :], torch.FloatTensor([[[pred_val]]])), dim=1)
            
    # Ensure no negative predictions
    predictions = [max(0, p) for p in predictions]
    return predictions
