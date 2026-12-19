"""Owner-run LoRA training starter. Requires approved training data, a licensed chat model and a CUDA GPU.
No production credentials, user records, or automatic deployment. Synthetic seed data is for smoke testing only.
"""
import argparse, json, pathlib
import torch
from datasets import Dataset
from peft import LoraConfig, get_peft_model
from transformers import AutoModelForCausalLM, AutoTokenizer, TrainingArguments, Trainer

def main():
    p=argparse.ArgumentParser()
    p.add_argument("--model",required=True,help="Explicitly approved, license-compatible Hugging Face chat model ID")
    p.add_argument("--data",required=True)
    p.add_argument("--out",default="rep-neural-adapter")
    p.add_argument("--smoke",action="store_true")
    a=p.parse_args()
    if not torch.cuda.is_available(): raise SystemExit("CUDA GPU required for this training recipe.")
    rows=[json.loads(l) for l in pathlib.Path(a.data).read_text().splitlines() if l.strip()]
    if len(rows)<500 and not a.smoke: raise SystemExit("Production training requires a substantially larger reviewed dataset (minimum gate: 500 examples).")
    if len(rows)<10: raise SystemExit("Insufficient examples.")
    tok=AutoTokenizer.from_pretrained(a.model,trust_remote_code=False)
    if not tok.chat_template: raise SystemExit("Model needs a chat template.")
    if tok.pad_token_id is None: tok.pad_token=tok.eos_token
    model=AutoModelForCausalLM.from_pretrained(a.model,torch_dtype=torch.float16,trust_remote_code=False)
    model=get_peft_model(model,LoraConfig(r=8,lora_alpha=16,lora_dropout=.05,target_modules="all-linear",task_type="CAUSAL_LM"))
    def encode(row):
        messages=row["messages"]
        if messages[-1]["role"]!="assistant": raise ValueError("Last turn must be assistant")
        prefix=tok.apply_chat_template(messages[:-1],tokenize=True,add_generation_prompt=True)
        full=tok.apply_chat_template(messages,tokenize=True,add_generation_prompt=False)
        if full[:len(prefix)]!=prefix: raise ValueError("Chat template prefix mismatch; use a compatible template.")
        if len(full)>2048: raise ValueError("Example exceeds 2048 tokens; review instead of silently truncating.")
        return {"input_ids":full,"attention_mask":[1]*len(full),"labels":[-100]*len(prefix)+full[len(prefix):]}
    def collate(batch):
        n=max(len(b["input_ids"]) for b in batch)
        return {k:torch.tensor([b[k]+[(-100 if k=="labels" else tok.pad_token_id if k=="input_ids" else 0)]*(n-len(b[k])) for b in batch]) for k in ("input_ids","attention_mask","labels")}
    split=Dataset.from_list([encode(r) for r in rows]).train_test_split(test_size=.2,seed=42)
    args=TrainingArguments(output_dir=a.out,per_device_train_batch_size=1,per_device_eval_batch_size=1,gradient_accumulation_steps=8,num_train_epochs=1 if a.smoke else 3,learning_rate=2e-4,fp16=True,logging_steps=5,report_to="none",save_strategy="no",seed=42)
    trainer=Trainer(model=model,args=args,train_dataset=split["train"],eval_dataset=split["test"],data_collator=collate)
    trainer.train()
    print(trainer.evaluate())
    model.save_pretrained(a.out)
    tok.save_pretrained(a.out)
    print("Adapter saved. Held-out loss is not a safety or deployment approval; run independent human-reviewed evaluations.")
if __name__=="__main__":main()
