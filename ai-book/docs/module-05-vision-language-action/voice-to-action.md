---
sidebar_position: 3
title: Voice-to-Action
description: Understanding voice command processing and action generation for humanoid robots
keywords: [Voice Recognition, Speech-to-Text, Action Generation, Voice Commands, Humanoid Robotics, Natural Language Processing]
---

# Voice-to-Action

Voice-to-Action systems enable humanoid robots to understand spoken commands and translate them into appropriate physical actions. This capability is essential for natural human-robot interaction, allowing users to communicate with robots using natural language in real-world environments.

## Voice Command Processing Pipeline

### Speech Recognition Integration

The foundation of voice-to-action systems is robust speech recognition that can operate in real-world environments:

```python
# Speech recognition for voice-to-action
import speech_recognition as sr
import torch
import torch.nn as nn
from transformers import Wav2Vec2Processor, Wav2Vec2ForCTC
import librosa
import numpy as np

class VoiceCommandProcessor:
    def __init__(self):
        # Initialize speech recognition
        self.recognizer = sr.Recognizer()
        self.microphone = sr.Microphone()

        # Use Wav2Vec2 for better accuracy
        self.processor = Wav2Vec2Processor.from_pretrained("facebook/wav2vec2-base-960h")
        self.model = Wav2Vec2ForCTC.from_pretrained("facebook/wav2vec2-base-960h")

        # Noise suppression
        self.recognizer.energy_threshold = 300  # Adjust for environment
        self.recognizer.dynamic_energy_threshold = True

        # Wake word detection
        self.wake_words = ["robot", "hey robot", "humanoid", "assistant"]
        self.command_keywords = [
            "move", "walk", "go", "come", "stop", "grasp", "pick", "place", "turn",
            "left", "right", "forward", "backward", "up", "down", "hello", "help"
        ]

    def listen_for_command(self, timeout=5):
        """Listen for voice command with wake word detection"""
        with self.microphone as source:
            # Adjust for ambient noise
            self.recognizer.adjust_for_ambient_noise(source)

            try:
                # Listen for audio
                print("Listening for command...")
                audio = self.recognizer.listen(source, timeout=timeout)

                # Convert to text using multiple engines
                command = self.recognize_speech(audio)

                if command:
                    print(f"Recognized: {command}")
                    return command
                else:
                    print("Could not understand command")
                    return None

            except sr.WaitTimeoutError:
                print("No speech detected within timeout")
                return None
            except sr.UnknownValueError:
                print("Could not understand audio")
                return None

    def recognize_speech(self, audio):
        """Recognize speech using multiple backends for better accuracy"""
        # Try multiple recognition engines
        results = []

        # Google Web Speech API (requires internet)
        try:
            google_result = self.recognizer.recognize_google(audio)
            results.append(("google", google_result))
        except:
            pass

        # Google Cloud Speech API (if credentials available)
        try:
            google_cloud_result = self.recognizer.recognize_google_cloud(audio)
            results.append(("google_cloud", google_cloud_result))
        except:
            pass

        # Wav2Vec2 (offline, requires more setup)
        try:
            # Convert audio to numpy array
            audio_data = np.frombuffer(audio.get_raw_data(), dtype=np.int16)
            audio_data = audio_data.astype(np.float32) / 32768.0  # Normalize

            # Process with Wav2Vec2
            inputs = self.processor(audio_data, sampling_rate=16000, return_tensors="pt", padding=True)
            with torch.no_grad():
                logits = self.model(inputs.input_values).logits

            predicted_ids = torch.argmax(logits, dim=-1)
            wav2vec_result = self.processor.batch_decode(predicted_ids)[0]
            results.append(("wav2vec2", wav2vec_result))
        except:
            pass

        # Return best result or majority vote
        if results:
            # For now, return the first result
            return results[0][1]

        return None

    def detect_wake_word(self, audio):
        """Detect wake word in audio stream"""
        try:
            text = self.recognizer.recognize_google(audio).lower()
            for wake_word in self.wake_words:
                if wake_word in text:
                    return True
            return False
        except:
            return False

    def preprocess_audio(self, audio_data):
        """Preprocess audio for better recognition"""
        # Apply noise reduction
        # This is a simplified version - in practice, use proper noise reduction
        if len(audio_data) > 0:
            # Normalize audio
            audio_data = audio_data / np.max(np.abs(audio_data))

            # Apply simple filtering
            # In practice, use librosa.effects.denoise or similar
            return audio_data
        return audio_data
```

### Advanced Voice Processing

For humanoid robots operating in complex environments, advanced voice processing is essential:

```python
# Advanced voice processing for humanoid robots
import webrtcvad
import pyaudio
import numpy as np
from scipy import signal
import torch
import torch.nn as nn

class AdvancedVoiceProcessor:
    def __init__(self):
        # Voice Activity Detection
        self.vad = webrtcvad.Vad()
        self.vad.set_mode(3)  # Aggressive VAD

        # Audio parameters
        self.sample_rate = 16000
        self.frame_duration = 30  # ms
        self.frame_size = int(self.sample_rate * self.frame_duration / 1000)

        # Audio stream
        self.audio = pyaudio.PyAudio()
        self.stream = None

        # Echo cancellation parameters
        self.echo_buffer = []
        self.buffer_size = 1024

        # Noise suppression
        self.noise_floor = 0.01

    def start_listening(self):
        """Start continuous listening with VAD"""
        self.stream = self.audio.open(
            format=pyaudio.paInt16,
            channels=1,
            rate=self.sample_rate,
            input=True,
            frames_per_buffer=self.frame_size
        )

        print("Starting continuous listening...")

        while True:
            try:
                # Read audio frame
                frame = self.stream.read(self.frame_size, exception_on_overflow=False)
                audio_data = np.frombuffer(frame, dtype=np.int16).astype(np.float32) / 32768.0

                # Apply VAD
                if self.is_speech(audio_data):
                    print("Speech detected, capturing command...")
                    command = self.capture_command()
                    if command:
                        return command

            except KeyboardInterrupt:
                break

        self.stop_listening()

    def is_speech(self, audio_frame):
        """Check if audio frame contains speech using VAD"""
        # Convert to 16-bit int for VAD
        frame_int16 = (audio_frame * 32767).astype(np.int16)
        frame_bytes = frame_int16.tobytes()

        try:
            return self.vad.is_speech(frame_bytes, self.sample_rate)
        except:
            return False

    def capture_command(self, duration=3.0):
        """Capture command after speech detection"""
        frames = []
        samples_to_capture = int(self.sample_rate * duration)

        print(f"Capturing {duration}s of audio...")

        for _ in range(int(samples_to_capture / self.frame_size)):
            frame = self.stream.read(self.frame_size, exception_on_overflow=False)
            frames.append(frame)

        # Combine frames
        audio_data = b''.join(frames)
        audio_array = np.frombuffer(audio_data, dtype=np.int16).astype(np.float32) / 32768.0

        # Apply noise reduction
        cleaned_audio = self.apply_noise_reduction(audio_array)

        # Convert to text
        return self.speech_to_text(cleaned_audio)

    def apply_noise_reduction(self, audio_data):
        """Apply basic noise reduction"""
        # Simple spectral subtraction
        # In practice, use more sophisticated methods like spectral gating
        if len(audio_data) > 0:
            # Estimate noise floor
            noise_floor = np.mean(np.abs(audio_data[:int(0.1 * self.sample_rate)]))  # First 100ms as noise estimate

            # Apply noise reduction
            magnitude = np.abs(audio_data)
            phase = np.sign(audio_data)
            reduced_magnitude = np.maximum(magnitude - noise_floor, 0)
            reduced_audio = reduced_magnitude * phase

            return reduced_audio

        return audio_data

    def speech_to_text(self, audio_data):
        """Convert speech to text using model"""
        # This would use a pre-trained ASR model
        # For now, we'll simulate with a placeholder
        import speech_recognition as sr

        # Convert numpy array to audio data format
        audio = sr.AudioData(
            (audio_data * 32767).astype(np.int16).tobytes(),
            self.sample_rate,
            2  # sample_width
        )

        recognizer = sr.Recognizer()
        try:
            return recognizer.recognize_google(audio)
        except:
            return None

    def stop_listening(self):
        """Stop audio stream"""
        if self.stream:
            self.stream.stop_stream()
            self.stream.close()
        self.audio.terminate()
```

## Command Understanding and Parsing

### Natural Language Command Processing

Processing natural language commands for action execution:

```python
# Command understanding and parsing
import spacy
import re
from typing import Dict, List, Tuple
import numpy as np

class CommandParser:
    def __init__(self):
        # Load spaCy model for NLP processing
        try:
            self.nlp = spacy.load("en_core_web_sm")
        except OSError:
            print("Please install spaCy English model: python -m spacy download en_core_web_sm")
            self.nlp = None

        # Define command patterns
        self.command_patterns = {
            'move': [
                r'go to (.+)',
                r'move to (.+)',
                r'walk to (.+)',
                r'go (.+)',
                r'walk (.+)'
            ],
            'grasp': [
                r'grasp (.+)',
                r'pick up (.+)',
                r'pick (.+)',
                r'take (.+)',
                r'grab (.+)'
            ],
            'place': [
                r'place (.+) (?:on|at) (.+)',
                r'put (.+) (?:on|at) (.+)',
                r'set (.+) (?:on|at) (.+)'
            ],
            'turn': [
                r'turn (.+)',
                r'rotate (.+)',
                r'face (.+)'
            ],
            'stop': [
                r'stop',
                r'hold',
                r'wait'
            ],
            'follow': [
                r'follow me',
                r'follow (.+)',
                r'come with me'
            ]
        }

        # Object categories and locations
        self.object_categories = [
            'cup', 'bottle', 'book', 'phone', 'computer', 'chair', 'table',
            'box', 'ball', 'toy', 'food', 'drink', 'tool', 'clothing'
        ]

        self.location_keywords = [
            'table', 'shelf', 'kitchen', 'bedroom', 'living room', 'office',
            'desk', 'counter', 'cabinet', 'drawer', 'sofa', 'bed'
        ]

        self.directions = {
            'left': (-1, 0, 0),
            'right': (1, 0, 0),
            'forward': (0, 1, 0),
            'backward': (0, -1, 0),
            'up': (0, 0, 1),
            'down': (0, 0, -1)
        }

    def parse_command(self, command_text: str) -> Dict:
        """Parse natural language command into structured format"""
        if not self.nlp:
            return self.fallback_parse(command_text)

        doc = self.nlp(command_text.lower())

        # Extract command type
        command_type = self.extract_command_type(doc)

        # Extract objects
        objects = self.extract_objects(doc)

        # Extract locations
        locations = self.extract_locations(doc)

        # Extract directions
        directions = self.extract_directions(doc)

        # Extract quantities
        quantities = self.extract_quantities(doc)

        return {
            'command_type': command_type,
            'objects': objects,
            'locations': locations,
            'directions': directions,
            'quantities': quantities,
            'raw_command': command_text,
            'confidence': self.estimate_confidence(command_text)
        }

    def extract_command_type(self, doc) -> str:
        """Extract the main command type from the document"""
        # Look for action verbs
        for token in doc:
            if token.pos_ == "VERB":
                verb_text = token.lemma_

                # Check against known patterns
                for cmd_type, patterns in self.command_patterns.items():
                    for pattern in patterns:
                        if re.search(pattern.replace('(.+)', '').strip(), doc.text):
                            return cmd_type

                # Direct verb matching
                if verb_text in ['go', 'move', 'walk']:
                    return 'move'
                elif verb_text in ['grasp', 'pick', 'take', 'grab']:
                    return 'grasp'
                elif verb_text in ['place', 'put', 'set']:
                    return 'place'
                elif verb_text in ['turn', 'rotate', 'face']:
                    return 'turn'
                elif verb_text in ['stop', 'hold', 'wait']:
                    return 'stop'
                elif verb_text in ['follow']:
                    return 'follow'

        return 'unknown'

    def extract_objects(self, doc) -> List[Dict]:
        """Extract objects from the document"""
        objects = []

        for ent in doc.ents:
            if ent.label_ in ["OBJECT", "PRODUCT", "ITEM"]:
                objects.append({
                    'text': ent.text,
                    'label': ent.label_,
                    'confidence': 0.9
                })

        # Also look for noun chunks that might be objects
        for chunk in doc.noun_chunks:
            if chunk.root.pos_ == "NOUN":
                if chunk.text.lower() in self.object_categories:
                    objects.append({
                        'text': chunk.text,
                        'label': 'OBJECT',
                        'confidence': 0.7
                    })

        return objects

    def extract_locations(self, doc) -> List[Dict]:
        """Extract locations from the document"""
        locations = []

        for ent in doc.ents:
            if ent.label_ in ["GPE", "FAC", "LOC"]:
                locations.append({
                    'text': ent.text,
                    'label': ent.label_,
                    'confidence': 0.9
                })

        # Look for location keywords
        for token in doc:
            if token.text.lower() in self.location_keywords:
                locations.append({
                    'text': token.text,
                    'label': 'LOCATION',
                    'confidence': 0.7
                })

        return locations

    def extract_directions(self, doc) -> List[Dict]:
        """Extract directions from the document"""
        directions = []

        for token in doc:
            if token.text.lower() in self.directions:
                directions.append({
                    'text': token.text,
                    'vector': self.directions[token.text.lower()],
                    'confidence': 0.9
                })

        return directions

    def extract_quantities(self, doc) -> List[Dict]:
        """Extract quantities from the document"""
        quantities = []

        for ent in doc.ents:
            if ent.label_ in ["CARDINAL", "MONEY", "QUANTITY", "DISTANCE"]:
                quantities.append({
                    'text': ent.text,
                    'label': ent.label_,
                    'value': ent.text
                })

        return quantities

    def estimate_confidence(self, command_text: str) -> float:
        """Estimate confidence in command understanding"""
        # Simple confidence estimation based on pattern matching
        confidence = 0.5  # Base confidence

        # Increase confidence if command matches known patterns
        for cmd_type, patterns in self.command_patterns.items():
            for pattern in patterns:
                if re.search(pattern.replace('(.+)', '').strip(), command_text.lower()):
                    confidence = max(confidence, 0.8)
                    break

        # Increase confidence if command contains known objects/locations
        for obj in self.object_categories:
            if obj in command_text.lower():
                confidence = min(confidence + 0.1, 1.0)

        for loc in self.location_keywords:
            if loc in command_text.lower():
                confidence = min(confidence + 0.1, 1.0)

        return confidence

    def fallback_parse(self, command_text: str) -> Dict:
        """Fallback parsing if spaCy is not available"""
        # Simple keyword-based parsing
        command_type = 'unknown'

        if any(word in command_text.lower() for word in ['go', 'move', 'walk']):
            command_type = 'move'
        elif any(word in command_text.lower() for word in ['grasp', 'pick', 'take', 'grab']):
            command_type = 'grasp'
        elif any(word in command_text.lower() for word in ['place', 'put', 'set']):
            command_type = 'place'
        elif any(word in command_text.lower() for word in ['turn', 'rotate', 'face']):
            command_type = 'turn'
        elif any(word in command_text.lower() for word in ['stop', 'hold', 'wait']):
            command_type = 'stop'

        return {
            'command_type': command_type,
            'objects': [],
            'locations': [],
            'directions': [],
            'quantities': [],
            'raw_command': command_text,
            'confidence': 0.6
        }
```

### Semantic Command Understanding

Advanced semantic understanding for complex commands:

```python
# Semantic command understanding
import torch
import torch.nn as nn
from transformers import AutoTokenizer, AutoModel
import numpy as np

class SemanticCommandUnderstanding(nn.Module):
    def __init__(self):
        super().__init__()

        # BERT-based semantic encoder
        self.tokenizer = AutoTokenizer.from_pretrained('bert-base-uncased')
        self.semantic_encoder = AutoModel.from_pretrained('bert-base-uncased')

        # Task-specific classifiers
        self.action_classifier = nn.Linear(768, 16)  # 16 action types
        self.object_classifier = nn.Linear(768, 64)  # 64 object categories
        self.location_classifier = nn.Linear(768, 32)  # 32 location categories

        # Relationship extraction
        self.relationship_extractor = nn.Linear(768, 128)

        # Confidence estimation
        self.confidence_estimator = nn.Linear(768, 1)

    def forward(self, command_text):
        """Process command text for semantic understanding"""
        # Tokenize command
        inputs = self.tokenizer(
            command_text,
            return_tensors="pt",
            padding=True,
            truncation=True,
            max_length=128
        )

        # Get semantic embeddings
        outputs = self.semantic_encoder(**inputs)
        embeddings = outputs.last_hidden_state.mean(dim=1)  # [batch, 768]

        # Classify different aspects
        action_logits = self.action_classifier(embeddings)
        object_logits = self.object_classifier(embeddings)
        location_logits = self.location_classifier(embeddings)
        relationship_logits = self.relationship_extractor(embeddings)

        # Estimate confidence
        confidence = torch.sigmoid(self.confidence_estimator(embeddings))

        return {
            'action_probs': torch.softmax(action_logits, dim=-1),
            'object_probs': torch.softmax(object_logits, dim=-1),
            'location_probs': torch.softmax(location_logits, dim=-1),
            'relationships': relationship_logits,
            'confidence': confidence,
            'embeddings': embeddings
        }

    def extract_semantic_structure(self, command_text):
        """Extract semantic structure from command"""
        with torch.no_grad():
            results = self(command_text)

        # Get top predictions
        action_idx = torch.argmax(results['action_probs'], dim=-1).item()
        object_idx = torch.argmax(results['object_probs'], dim=-1).item()
        location_idx = torch.argmax(results['location_probs'], dim=-1).item()

        # Map to actual labels (in practice, these would be defined)
        action_labels = ['move', 'grasp', 'place', 'turn', 'stop', 'follow', 'look', 'speak']
        object_labels = ['cup', 'bottle', 'book', 'phone', 'table', 'chair', 'ball', 'food']
        location_labels = ['kitchen', 'bedroom', 'living room', 'office', 'table', 'shelf']

        return {
            'action': action_labels[action_idx] if action_idx < len(action_labels) else 'unknown',
            'object': object_labels[object_idx] if object_idx < len(object_labels) else 'unknown',
            'location': location_labels[location_idx] if location_idx < len(location_labels) else 'unknown',
            'confidence': results['confidence'].item()
        }
```

## Action Generation from Voice Commands

### Command-to-Action Mapping

Converting parsed commands to executable robot actions:

```python
# Command to action mapping
import numpy as np
from typing import Dict, List, Tuple
import math

class CommandToActionMapper:
    def __init__(self):
        # Define action spaces for different command types
        self.action_spaces = {
            'move': self.move_action_space,
            'grasp': self.grasp_action_space,
            'place': self.place_action_space,
            'turn': self.turn_action_space,
            'stop': self.stop_action_space,
            'follow': self.follow_action_space
        }

        # Object location mapping (in practice, this would come from perception)
        self.object_locations = {}
        self.location_coordinates = {
            'kitchen': [2.0, 3.0, 0.0],
            'bedroom': [-1.0, 2.0, 0.0],
            'living room': [0.0, 0.0, 0.0],
            'office': [3.0, -1.0, 0.0],
            'table': [1.0, 1.0, 0.0],
            'shelf': [2.0, 0.0, 0.0]
        }

        # Robot configuration
        self.robot_position = [0.0, 0.0, 0.0]
        self.robot_orientation = 0.0  # in radians

    def map_command_to_action(self, parsed_command: Dict) -> Dict:
        """Map parsed command to robot action"""
        command_type = parsed_command['command_type']

        if command_type in self.action_spaces:
            action = self.action_spaces[command_type](parsed_command)
        else:
            # Default action for unknown commands
            action = self.unknown_action(parsed_command)

        return action

    def move_action_space(self, parsed_command: Dict) -> Dict:
        """Generate move action from command"""
        action = {
            'type': 'locomotion',
            'parameters': {}
        }

        # Extract target location
        if parsed_command['locations']:
            target_location = parsed_command['locations'][0]['text']
            if target_location in self.location_coordinates:
                target_coords = self.location_coordinates[target_location]
                action['parameters']['target_position'] = target_coords
            else:
                # If location not in known coordinates, use relative movement
                action['parameters']['relative_movement'] = self.parse_directions(parsed_command)
        else:
            # Use relative directions
            action['parameters']['relative_movement'] = self.parse_directions(parsed_command)

        # Set movement speed based on confidence
        confidence = parsed_command.get('confidence', 0.5)
        action['parameters']['speed'] = min(confidence * 0.8, 0.5)  # Max 0.5 m/s

        return action

    def grasp_action_space(self, parsed_command: Dict) -> Dict:
        """Generate grasp action from command"""
        action = {
            'type': 'manipulation',
            'parameters': {
                'action': 'grasp'
            }
        }

        # Extract target object
        if parsed_command['objects']:
            target_object = parsed_command['objects'][0]['text']
            action['parameters']['target_object'] = target_object

            # Look up object location (in practice, this would come from perception)
            if target_object in self.object_locations:
                action['parameters']['object_position'] = self.object_locations[target_object]
            else:
                action['parameters']['object_position'] = [0.5, 0.0, 0.8]  # Default position
        else:
            # Default to front position
            action['parameters']['object_position'] = [0.5, 0.0, 0.8]

        # Set grasp parameters
        action['parameters']['grasp_type'] = 'precision'  # Default
        action['parameters']['force'] = 10.0  # Default force

        return action

    def place_action_space(self, parsed_command: Dict) -> Dict:
        """Generate place action from command"""
        action = {
            'type': 'manipulation',
            'parameters': {
                'action': 'place'
            }
        }

        # Extract target location
        if len(parsed_command['locations']) >= 2:
            # Place at second location (e.g., "place cup on table")
            target_location = parsed_command['locations'][1]['text']
            if target_location in self.location_coordinates:
                action['parameters']['target_position'] = self.location_coordinates[target_location]
            else:
                action['parameters']['target_position'] = [1.0, 0.0, 0.8]  # Default
        else:
            # Default placement position
            action['parameters']['target_position'] = [1.0, 0.0, 0.8]

        # Set placement parameters
        action['parameters']['orientation'] = [0, 0, 0, 1]  # Default quaternion
        action['parameters']['release_force'] = 5.0

        return action

    def turn_action_space(self, parsed_command: Dict) -> Dict:
        """Generate turn action from command"""
        action = {
            'type': 'locomotion',
            'parameters': {
                'action': 'turn'
            }
        }

        # Extract turn direction
        directions = self.parse_directions(parsed_command)
        if directions:
            action['parameters']['turn_angle'] = directions[0]['angle']
        else:
            # Default turn (e.g., turn around)
            action['parameters']['turn_angle'] = math.pi  # 180 degrees

        # Set turn speed
        action['parameters']['turn_speed'] = 0.5  # rad/s

        return action

    def stop_action_space(self, parsed_command: Dict) -> Dict:
        """Generate stop action"""
        return {
            'type': 'locomotion',
            'parameters': {
                'action': 'stop',
                'velocity': [0.0, 0.0, 0.0]
            }
        }

    def follow_action_space(self, parsed_command: Dict) -> Dict:
        """Generate follow action"""
        return {
            'type': 'locomotion',
            'parameters': {
                'action': 'follow',
                'target': 'human',  # Default target
                'distance': 1.0,    # Maintain 1m distance
                'max_speed': 0.3    # Max speed 0.3 m/s
            }
        }

    def unknown_action(self, parsed_command: Dict) -> Dict:
        """Handle unknown commands"""
        return {
            'type': 'unknown',
            'parameters': {
                'raw_command': parsed_command['raw_command'],
                'confidence': parsed_command.get('confidence', 0.0)
            }
        }

    def parse_directions(self, parsed_command: Dict) -> List[Dict]:
        """Parse directional information from command"""
        directions = []

        for direction in parsed_command['directions']:
            dir_text = direction['text']
            if dir_text in ['left', 'right', 'forward', 'backward']:
                angle_map = {
                    'left': math.pi / 2,      # 90 degrees left
                    'right': -math.pi / 2,    # 90 degrees right
                    'forward': 0,             # Forward
                    'backward': math.pi       # 180 degrees (backward)
                }
                directions.append({
                    'direction': dir_text,
                    'angle': angle_map[dir_text],
                    'magnitude': 1.0  # Default magnitude
                })

        return directions

    def update_robot_state(self, new_position: List[float], new_orientation: float):
        """Update robot state for relative command processing"""
        self.robot_position = new_position
        self.robot_orientation = new_orientation
```

### Action Execution Pipeline

The complete pipeline from voice command to action execution:

```python
# Complete voice-to-action pipeline
import rclpy
from rclpy.node import Node
from std_msgs.msg import String, Float32MultiArray
from geometry_msgs.msg import Twist, Pose
from sensor_msgs.msg import JointState
from action_msgs.msg import GoalStatus
from rclpy.action import ActionServer
import threading
import time

class VoiceToActionPipeline(Node):
    def __init__(self):
        super().__init__('voice_to_action_pipeline')

        # Initialize components
        self.voice_processor = AdvancedVoiceProcessor()
        self.command_parser = CommandParser()
        self.semantic_understanding = SemanticCommandUnderstanding()
        self.action_mapper = CommandToActionMapper()

        # Publishers
        self.cmd_vel_pub = self.create_publisher(Twist, '/cmd_vel', 10)
        self.joint_cmd_pub = self.create_publisher(JointState, '/joint_commands', 10)
        self.status_pub = self.create_publisher(String, '/voice_status', 10)

        # Subscribers
        self.robot_state_sub = self.create_subscription(
            JointState, '/joint_states', self.robot_state_callback, 10
        )

        # Action execution tracking
        self.current_action = None
        self.action_executing = False

        # Start voice processing thread
        self.voice_thread = threading.Thread(target=self.voice_processing_loop, daemon=True)
        self.voice_thread.start()

        self.get_logger().info('Voice-to-Action pipeline initialized')

    def voice_processing_loop(self):
        """Main voice processing loop"""
        while rclpy.ok():
            try:
                # Listen for voice command
                command_text = self.voice_processor.start_listening()

                if command_text:
                    # Process the command
                    self.process_voice_command(command_text)

            except Exception as e:
                self.get_logger().error(f'Error in voice processing: {e}')
                time.sleep(0.1)  # Brief pause before retrying

    def process_voice_command(self, command_text: str):
        """Process a voice command through the entire pipeline"""
        self.get_logger().info(f'Processing command: {command_text}')

        # Update status
        status_msg = String()
        status_msg.data = f"Processing: {command_text}"
        self.status_pub.publish(status_msg)

        try:
            # Step 1: Parse the command
            parsed_command = self.command_parser.parse_command(command_text)
            self.get_logger().info(f'Parsed command: {parsed_command}')

            # Step 2: Semantic understanding
            semantic_result = self.semantic_understanding.extract_semantic_structure(command_text)
            self.get_logger().info(f'Semantic result: {semantic_result}')

            # Step 3: Map to action
            action = self.action_mapper.map_command_to_action(parsed_command)
            self.get_logger().info(f'Mapped action: {action}')

            # Step 4: Execute action
            self.execute_action(action)

        except Exception as e:
            self.get_logger().error(f'Error processing command: {e}')
            error_msg = String()
            error_msg.data = f"Error processing command: {e}"
            self.status_pub.publish(error_msg)

    def execute_action(self, action: Dict):
        """Execute the mapped action"""
        if self.action_executing:
            self.get_logger().warn('Action already executing, skipping command')
            return

        self.action_executing = True
        self.current_action = action

        try:
            action_type = action['type']

            if action_type == 'locomotion':
                self.execute_locomotion_action(action)
            elif action_type == 'manipulation':
                self.execute_manipulation_action(action)
            elif action_type == 'unknown':
                self.handle_unknown_command(action)
            else:
                self.get_logger().warn(f'Unknown action type: {action_type}')

        except Exception as e:
            self.get_logger().error(f'Error executing action: {e}')
        finally:
            self.action_executing = False
            self.current_action = None

    def execute_locomotion_action(self, action: Dict):
        """Execute locomotion action"""
        params = action['parameters']

        if 'target_position' in params:
            # Navigate to target position
            self.navigate_to_position(params['target_position'])
        elif 'relative_movement' in params:
            # Execute relative movement
            self.execute_relative_movement(params['relative_movement'])
        elif 'action' in params and params['action'] == 'turn':
            # Execute turn action
            self.execute_turn_action(params)
        elif 'action' in params and params['action'] == 'stop':
            # Stop the robot
            self.stop_robot()
        elif 'action' in params and params['action'] == 'follow':
            # Follow action
            self.start_follow_behavior(params)

    def execute_manipulation_action(self, action: Dict):
        """Execute manipulation action"""
        params = action['parameters']

        if params['action'] == 'grasp':
            self.execute_grasp_action(params)
        elif params['action'] == 'place':
            self.execute_place_action(params)

    def navigate_to_position(self, target_position):
        """Navigate to a specific position"""
        # Simple proportional controller
        current_pos = self.get_current_position()  # This would get from odometry
        if current_pos is None:
            current_pos = [0.0, 0.0, 0.0]

        dx = target_position[0] - current_pos[0]
        dy = target_position[1] - current_pos[1]

        distance = (dx**2 + dy**2)**0.5

        if distance > 0.1:  # If not already close enough
            # Calculate velocity
            max_speed = 0.3  # m/s
            speed = min(max_speed, distance * 0.5)  # Proportional speed

            vel_x = (dx / distance) * speed
            vel_y = (dy / distance) * speed

            cmd_vel = Twist()
            cmd_vel.linear.x = float(vel_x)
            cmd_vel.linear.y = float(vel_y)

            self.cmd_vel_pub.publish(cmd_vel)
        else:
            # Stop when reached
            self.stop_robot()

    def execute_relative_movement(self, directions):
        """Execute relative movement based on directions"""
        if directions:
            direction = directions[0]  # Use first direction
            cmd_vel = Twist()

            if direction['direction'] == 'forward':
                cmd_vel.linear.x = 0.3
            elif direction['direction'] == 'backward':
                cmd_vel.linear.x = -0.3
            elif direction['direction'] == 'left':
                cmd_vel.linear.y = 0.3
            elif direction['direction'] == 'right':
                cmd_vel.linear.y = -0.3

            self.cmd_vel_pub.publish(cmd_vel)

    def execute_turn_action(self, params):
        """Execute turn action"""
        cmd_vel = Twist()
        cmd_vel.angular.z = params['turn_speed']  # Apply turn speed
        self.cmd_vel_pub.publish(cmd_vel)

        # Turn for a short duration
        time.sleep(1.0)  # Turn for 1 second
        self.stop_robot()

    def execute_grasp_action(self, params):
        """Execute grasp action"""
        # This would send commands to the robot's gripper/arm
        # For now, just log the action
        self.get_logger().info(f'Executing grasp for object: {params.get("target_object", "unknown")}')

    def execute_place_action(self, params):
        """Execute place action"""
        # This would send commands to the robot's gripper/arm to release
        self.get_logger().info(f'Executing place at position: {params.get("target_position", "unknown")}')

    def stop_robot(self):
        """Stop robot movement"""
        cmd_vel = Twist()
        cmd_vel.linear.x = 0.0
        cmd_vel.linear.y = 0.0
        cmd_vel.linear.z = 0.0
        cmd_vel.angular.x = 0.0
        cmd_vel.angular.y = 0.0
        cmd_vel.angular.z = 0.0
        self.cmd_vel_pub.publish(cmd_vel)

    def robot_state_callback(self, msg: JointState):
        """Update robot state from joint states"""
        # Update internal robot state tracking
        pass

    def get_current_position(self):
        """Get current robot position (placeholder)"""
        # In practice, this would come from odometry
        return [0.0, 0.0, 0.0]

    def handle_unknown_command(self, action: Dict):
        """Handle unknown commands"""
        self.get_logger().warn(f'Unknown command received: {action}')

        # Publish status about unknown command
        status_msg = String()
        status_msg.data = f"Unknown command: {action['parameters']['raw_command']}"
        self.status_pub.publish(status_msg)
```

## Advanced Voice Processing Features

### Multi-Modal Voice Processing

Integrating voice commands with visual context:

```python
# Multi-modal voice processing
import torch
import torch.nn as nn
from transformers import AutoTokenizer, AutoModel
import numpy as np

class MultiModalVoiceProcessor(nn.Module):
    def __init__(self):
        super().__init__()

        # Vision encoder
        self.vision_encoder = self.initialize_vision_encoder()

        # Language encoder
        self.language_encoder = AutoModel.from_pretrained('bert-base-uncased')
        self.tokenizer = AutoTokenizer.from_pretrained('bert-base-uncased')

        # Multimodal fusion
        self.fusion_network = nn.Sequential(
            nn.Linear(768 + 2048, 1024),  # Language + Vision features
            nn.ReLU(),
            nn.Dropout(0.1),
            nn.Linear(1024, 512),
            nn.ReLU()
        )

        # Command classification
        self.command_classifier = nn.Linear(512, 16)  # 16 different commands

    def initialize_vision_encoder(self):
        """Initialize vision encoder (using ResNet as example)"""
        import torchvision.models as models
        vision_model = models.resnet50(pretrained=True)
        vision_model.fc = nn.Identity()  # Remove classification head
        return vision_model

    def forward(self, image_tensor, command_text):
        """Process image and command text together"""
        # Process vision
        vision_features = self.vision_encoder(image_tensor)

        # Process language
        text_inputs = self.tokenizer(
            command_text,
            return_tensors="pt",
            padding=True,
            truncation=True,
            max_length=128
        )
        language_outputs = self.language_encoder(**text_inputs)
        language_features = language_outputs.last_hidden_state.mean(dim=1)

        # Fuse multimodal features
        fused_features = torch.cat([vision_features, language_features], dim=-1)
        fused_features = self.fusion_network(fused_features)

        # Classify command in context
        command_logits = self.command_classifier(fused_features)
        command_probs = torch.softmax(command_logits, dim=-1)

        return {
            'command_probs': command_probs,
            'fused_features': fused_features,
            'vision_features': vision_features,
            'language_features': language_features
        }

    def process_command_with_context(self, environment_image, command_text):
        """Process command using environmental context"""
        with torch.no_grad():
            results = self(environment_image, command_text)

        # Get most likely command
        command_idx = torch.argmax(results['command_probs'], dim=-1).item()
        confidence = torch.max(results['command_probs'], dim=-1).values.item()

        return {
            'command_type': self.get_command_label(command_idx),
            'confidence': confidence,
            'fused_features': results['fused_features']
        }

    def get_command_label(self, idx):
        """Map command index to label"""
        labels = [
            'move_to_object', 'grasp_object', 'place_object', 'turn_left',
            'turn_right', 'move_forward', 'move_backward', 'stop',
            'follow_person', 'look_at_object', 'point_at_object', 'wave',
            'speak', 'dance', 'sleep', 'wake_up'
        ]
        return labels[idx] if idx < len(labels) else 'unknown'
```

## Learning Outcomes for Instructors

### Module Learning Outcomes
By the end of this section, students will be able to:
- Implement voice recognition and command processing systems
- Parse natural language commands into structured formats
- Map voice commands to executable robot actions
- Integrate voice processing with multimodal perception systems

### Assessment Guidelines
- **Knowledge Assessment**: Students explain voice-to-action pipeline components
- **Application Assessment**: Students implement a voice command system for a robot
- **Integration Assessment**: Students integrate voice processing with robot control

### Curriculum Planning Resources
- **Prerequisites**: Basic understanding of speech recognition and ROS 2
- **Duration**: 4-5 hours for complete understanding
- **Instructor Notes**: Provide access to microphones and audio processing resources

## Summary

**Topic**: Voice-to-Action
**Key Concepts**: Speech Recognition, Natural Language Processing, Command Mapping, Multi-Modal Processing
**Technical Elements**: ASR Systems, Command Parsing, Action Generation, ROS Integration
**Voice Processing**: Speech-to-Text, Command Understanding, Action Execution
**Learning Objectives**: Implement Recognition, Parse Commands, Generate Actions, Integrate Systems
**Target Audience**: Students learning voice interfaces for robotics
**Assessment Methods**: Knowledge, Application, and Integration assessments
**Duration**: 4-5 hours