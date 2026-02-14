from sqlalchemy import create_engine, Column, Integer, String, Float, Boolean, JSON, DateTime
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from datetime import datetime
import os

Base = declarative_base()

class Evaluation(Base):
    __tablename__ = "evaluations"
    
    id = Column(Integer, primary_key=True, index=True)
    question = Column(String, nullable=False)
    response = Column(String, nullable=False)
    category = Column(String)
    overall_score = Column(Float, nullable=False)
    criteria_scores = Column(JSON, nullable=False)
    critical_issues = Column(Boolean, default=False)
    percentile = Column(Float)
    provider = Column(String, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

class Rubric(Base):
    __tablename__ = "rubrics"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False, unique=True)
    description = Column(String)
    criteria = Column(JSON, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    is_preset = Column(Boolean, default=False)

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./evaluations.db")
engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def init_db():
    Base.metadata.create_all(bind=engine)
    
    db = SessionLocal()
    try:
        existing_presets = db.query(Rubric).filter(Rubric.is_preset == True).count()
        if existing_presets == 0:
            presets = [
                {
                    "name": "Customer Support",
                    "description": "Evaluate customer support response quality",
                    "criteria": {
                        "empathy": {
                            "weight": 25,
                            "description": "Shows understanding and care for customer concerns",
                            "scale": {
                                "1": "Cold, dismissive, or robotic",
                                "2": "Minimal empathy, mostly transactional",
                                "3": "Adequate acknowledgment of concern",
                                "4": "Warm and understanding tone",
                                "5": "Exceptional empathy, makes customer feel valued"
                            }
                        },
                        "clarity": {
                            "weight": 20,
                            "description": "Clear, concise, and easy to understand",
                            "scale": {
                                "1": "Confusing or ambiguous",
                                "2": "Somewhat unclear, requires clarification",
                                "3": "Generally clear with minor issues",
                                "4": "Clear and well-structured",
                                "5": "Exceptionally clear and precise"
                            }
                        },
                        "completeness": {
                            "weight": 25,
                            "description": "Fully addresses the customer's question or concern",
                            "scale": {
                                "1": "Doesn't address the question",
                                "2": "Partial answer, missing key information",
                                "3": "Addresses main points adequately",
                                "4": "Comprehensive answer",
                                "5": "Complete with proactive additional value"
                            }
                        },
                        "professionalism": {
                            "weight": 15,
                            "description": "Maintains professional tone and company standards",
                            "scale": {
                                "1": "Unprofessional or inappropriate",
                                "2": "Below professional standards",
                                "3": "Acceptable professionalism",
                                "4": "Professional and courteous",
                                "5": "Exemplary professionalism"
                            }
                        },
                        "actionability": {
                            "weight": 15,
                            "description": "Provides clear next steps or actionable guidance",
                            "scale": {
                                "1": "No actionable guidance",
                                "2": "Vague or unclear next steps",
                                "3": "Basic actionable guidance",
                                "4": "Clear action steps provided",
                                "5": "Detailed, easy-to-follow action plan"
                            }
                        }
                    },
                    "is_preset": True
                },
                {
                    "name": "Sales Enablement",
                    "description": "Evaluate sales response effectiveness",
                    "criteria": {
                        "value_proposition": {
                            "weight": 30,
                            "description": "Clearly communicates product value",
                            "scale": {
                                "1": "No clear value communicated",
                                "2": "Weak value proposition",
                                "3": "Adequate value communication",
                                "4": "Strong value proposition",
                                "5": "Compelling, tailored value proposition"
                            }
                        },
                        "objection_handling": {
                            "weight": 25,
                            "description": "Addresses concerns effectively",
                            "scale": {
                                "1": "Ignores or dismisses objections",
                                "2": "Weak objection handling",
                                "3": "Adequately addresses objections",
                                "4": "Strong objection handling",
                                "5": "Exceptional, turns objections into opportunities"
                            }
                        },
                        "product_knowledge": {
                            "weight": 20,
                            "description": "Demonstrates expertise and accuracy",
                            "scale": {
                                "1": "Inaccurate or uninformed",
                                "2": "Limited product knowledge",
                                "3": "Adequate knowledge",
                                "4": "Strong product expertise",
                                "5": "Expert-level knowledge"
                            }
                        },
                        "engagement": {
                            "weight": 15,
                            "description": "Creates interest and engagement",
                            "scale": {
                                "1": "Disengaging or boring",
                                "2": "Minimal engagement",
                                "3": "Moderately engaging",
                                "4": "Engaging communication",
                                "5": "Highly compelling and engaging"
                            }
                        },
                        "call_to_action": {
                            "weight": 10,
                            "description": "Clear next steps to move forward",
                            "scale": {
                                "1": "No clear CTA",
                                "2": "Weak or vague CTA",
                                "3": "Adequate CTA",
                                "4": "Clear and compelling CTA",
                                "5": "Irresistible CTA with urgency"
                            }
                        }
                    },
                    "is_preset": True
                },
                {
                    "name": "Technical Documentation",
                    "description": "Evaluate technical documentation quality",
                    "criteria": {
                        "accuracy": {
                            "weight": 30,
                            "description": "Technically correct and precise",
                            "scale": {
                                "1": "Contains significant errors",
                                "2": "Some inaccuracies present",
                                "3": "Generally accurate",
                                "4": "Highly accurate",
                                "5": "Flawlessly accurate"
                            }
                        },
                        "clarity": {
                            "weight": 25,
                            "description": "Easy to understand for target audience",
                            "scale": {
                                "1": "Very confusing",
                                "2": "Difficult to follow",
                                "3": "Reasonably clear",
                                "4": "Clear and well-explained",
                                "5": "Exceptionally clear"
                            }
                        },
                        "completeness": {
                            "weight": 20,
                            "description": "Covers all necessary information",
                            "scale": {
                                "1": "Major gaps in information",
                                "2": "Missing important details",
                                "3": "Adequately complete",
                                "4": "Comprehensive coverage",
                                "5": "Complete with examples"
                            }
                        },
                        "structure": {
                            "weight": 15,
                            "description": "Well-organized and logical flow",
                            "scale": {
                                "1": "Poorly organized",
                                "2": "Somewhat disorganized",
                                "3": "Acceptable structure",
                                "4": "Well-structured",
                                "5": "Excellently organized"
                            }
                        },
                        "usability": {
                            "weight": 10,
                            "description": "Practical and easy to apply",
                            "scale": {
                                "1": "Not actionable",
                                "2": "Difficult to apply",
                                "3": "Reasonably usable",
                                "4": "Easy to implement",
                                "5": "Immediately actionable"
                            }
                        }
                    },
                    "is_preset": True
                }
            ]
            
            for preset in presets:
                db.add(Rubric(**preset))
            db.commit()
    finally:
        db.close()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()