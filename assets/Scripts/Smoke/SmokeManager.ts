import { _decorator, Component, Node, SpringJoint2D, Sprite, UITransform,Animation, AnimationClip, animation, SpriteFrame } from 'cc';
import { IEntity } from '../../levels';
import { EntityManager } from '../../Base/EntityManager';
import { SmokeStateMachine } from './SmokeStateMachine';
const { ccclass, property } = _decorator;



@ccclass('SmokeManager')
export class SmokeManager extends EntityManager {
  // 初始化
  async init(params:IEntity) {
    // 3. 初始化状态机
    this.fsm = this.addComponent(SmokeStateMachine)
    await this.fsm.init()
    super.init(params)  // 调用父类初始化
  }

}
