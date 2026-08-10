import pytest
from unittest.mock import patch, MagicMock
from importlib.machinery import SourceFileLoader
import importlib.util
import sys
import torch
import pandas as pd

# Dynamically load the 'Python' file as a module
loader = SourceFileLoader('python_module', './Python')
spec = importlib.util.spec_from_loader(loader.name, loader)
python_module = importlib.util.module_from_spec(spec)
sys.modules['python_module'] = python_module
loader.exec_module(python_module)


def test_predict_risk_happy_path():
    """Test predict_risk with valid user data list and successful model/scaler mocks."""
    with patch('python_module.load_model') as mock_load_model:
        # Arrange
        mock_model = MagicMock()
        mock_model.return_value.item.return_value = 0.85

        mock_scaler = MagicMock()
        mock_scaler.transform.return_value = [[0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9]]

        mock_load_model.return_value = (mock_model, mock_scaler)

        user_data = {
            'age': 5.0,
            'family_history': 1,
            'bilirubin_trend': 1.5,
            'cholesterol_level': 280.0,
            'ggt_level': 80.0,
            'activity_level': 2.0,
            'sleep_hours': 6.0,
            'nutrition_score': 55.0,
            'stress_score': 75.0
        }

        # Act
        risk = python_module.predict_risk(user_data)

        # Assert
        assert risk == 0.85
        mock_load_model.assert_called_once()
        mock_scaler.transform.assert_called_once()

        # Ensure model is called with the correct tensor type and values
        model_call_args = mock_model.call_args[0]
        assert len(model_call_args) == 1
        tensor_arg = model_call_args[0]
        assert isinstance(tensor_arg, torch.FloatTensor)
        assert torch.allclose(tensor_arg, torch.FloatTensor([[0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9]]))

def test_predict_risk_missing_features():
    """Test predict_risk when scaler throws an error due to missing features."""
    with patch('python_module.load_model') as mock_load_model:
        # Arrange
        mock_model = MagicMock()
        mock_scaler = MagicMock()

        # Simulate ValueError when scaler gets bad data (e.g. mismatched columns)
        mock_scaler.transform.side_effect = ValueError("Expected 9 features, got 3")

        mock_load_model.return_value = (mock_model, mock_scaler)

        # Incomplete user data
        user_data = {
            'age': 5.0,
            'family_history': 1,
            'bilirubin_trend': 1.5,
        }

        # Act & Assert
        with pytest.raises(ValueError, match="Expected 9 features, got 3"):
            python_module.predict_risk(user_data)

        mock_load_model.assert_called_once()
        mock_scaler.transform.assert_called_once()
        mock_model.assert_not_called()

def test_predict_risk_model_error():
    """Test predict_risk when the model encounters a runtime error."""
    with patch('python_module.load_model') as mock_load_model:
        # Arrange
        mock_model = MagicMock()
        mock_scaler = MagicMock()

        mock_scaler.transform.return_value = [[0.1]*9]

        # Simulate model error during inference
        mock_model.side_effect = RuntimeError("Tensor mismatch")

        mock_load_model.return_value = (mock_model, mock_scaler)

        user_data = {
            'age': 5.0,
            'family_history': 1,
            'bilirubin_trend': 1.5,
            'cholesterol_level': 280.0,
            'ggt_level': 80.0,
            'activity_level': 2.0,
            'sleep_hours': 6.0,
            'nutrition_score': 55.0,
            'stress_score': 75.0
        }

        # Act & Assert
        with pytest.raises(RuntimeError, match="Tensor mismatch"):
            python_module.predict_risk(user_data)

        mock_load_model.assert_called_once()
        mock_scaler.transform.assert_called_once()
        mock_model.assert_called_once()
