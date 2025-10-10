import { _decorator ,Animation} from "cc";
import { getInitParamsNumber, getInitParamsTrigger, StateMachine } from "../../Base/StateMachine"
import { ENTITY_STATE_ENUM, PARAMS_NAME_ENUM } from "../../Enums";
import IdleSubStateMachine from "./IdleSubStateMachine";
import AttackSubStateMachine from "./AttackSubStateMachine";
import { EntityManager } from "../../Base/EntityManager";
import DeathSubStateMachine from "./DeathSubStateMachine";
const { ccclass, property } = _decorator;

@ccclass('WoodenSkeletonStateMachine')
export class WoodenSkeletonStateMachine extends StateMachine {
  async init(){
    this.animationComponent=this.addComponent(Animation)
    this.initParams()         // 初始化参数
    this.initStateMachines()  // 初始化状态机列表
    this.initAnimationEvent() // 初始化动画事件

    //解决异步资源加载
    await Promise.all(this.waitingList)
  }

  initParams(){
    this.params.set(PARAMS_NAME_ENUM.IDLE,getInitParamsTrigger())
    this.params.set(PARAMS_NAME_ENUM.ATTACK,getInitParamsTrigger())
    this.params.set(PARAMS_NAME_ENUM.DEATH,getInitParamsTrigger())
    this.params.set(PARAMS_NAME_ENUM.DIRECTION,getInitParamsNumber())
  }

  initStateMachines(){
    this.stateMachines.set(PARAMS_NAME_ENUM.IDLE,new IdleSubStateMachine(this))
    this.stateMachines.set(PARAMS_NAME_ENUM.ATTACK,new AttackSubStateMachine(this))
    this.stateMachines.set(PARAMS_NAME_ENUM.DEATH,new DeathSubStateMachine(this))
  }

  initAnimationEvent(){
    this.animationComponent.on(Animation.EventType.FINISHED,()=>{
      //结束后回到idle状态
      const name=this.animationComponent.defaultClip.name
      const whiteList=['attack']
      if(whiteList.some(v=>name.includes(v))){
        this.node.getComponent(EntityManager).state=ENTITY_STATE_ENUM.IDLE
        // this.setParams(PARAMS_NAME_ENUM.IDLE,true)
      }
    })
  }

  run(){
    switch(this.currentState){
      case this.stateMachines.get(PARAMS_NAME_ENUM.ATTACK):
      case this.stateMachines.get(PARAMS_NAME_ENUM.DEATH):
      case this.stateMachines.get(PARAMS_NAME_ENUM.IDLE):
        if(this.params.get(PARAMS_NAME_ENUM.ATTACK).value){
          this.currentState=this.stateMachines.get(PARAMS_NAME_ENUM.ATTACK)
        }else if(this.params.get(PARAMS_NAME_ENUM.DEATH).value){
          this.currentState=this.stateMachines.get(PARAMS_NAME_ENUM.DEATH)
        }else if(this.params.get(PARAMS_NAME_ENUM.IDLE).value){
          this.currentState=this.stateMachines.get(PARAMS_NAME_ENUM.IDLE)
        }else{
          this.currentState=this.currentState
        }
        break;
      default:
        // 未知状态时重置为IDLE
        this.currentState=this.stateMachines.get(PARAMS_NAME_ENUM.IDLE)
        break;
    }
  }
}

